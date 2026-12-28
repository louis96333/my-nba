import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeGame, type EspnSummary } from "./normalize.ts";

const names = ["MIN", "PTS", "FG", "3PT", "FT", "REB", "AST", "TO", "STL", "BLK", "OREB", "DREB", "PF", "+/-"];
const line = ["12", "9", "3-6", "1-2", "2-2", "4", "3", "1", "2", "1", "1", "3", "5", "+7"];
const who = (id: string) => ({ id, displayName: `P${id}` });
const coach = "COACH'S DECISION";

function summary(state: string, period = 2, name = "STATUS_IN_PROGRESS"): EspnSummary {
  return {
    header: {
      id: "1",
      date: "",
      competitions: [{
        date: "2026-12-29T00:30Z",
        status: { period, displayClock: "5:42", type: { state, name } },
        competitors: [
          { homeAway: "home", score: "50", team: { id: "10", abbreviation: "HOU" } },
          { homeAway: "away", score: "48", team: { id: "25", abbreviation: "OKC" } },
        ],
      }],
    },
    boxscore: state === "pre" ? {} : {
      players: [{
        team: { id: "10" },
        statistics: [{
          names,
          totals: ["", ...line.slice(1)],
          athletes: [
            { athlete: who("1"), active: true, starter: true, didNotPlay: false, reason: coach, stats: line },
            { athlete: who("2"), active: false, didNotPlay: false, reason: coach, stats: line },
            { athlete: who("3"), active: false, didNotPlay: true, reason: coach, stats: [] },
            { athlete: who("4"), active: false, didNotPlay: true, reason: "ILLNESS", stats: [] },
          ],
        }],
      }],
    },
  };
}
const injuries = {
  injuries: [{
    id: "10",
    injuries: [
      { status: "Out", details: { type: "Knee", side: "Left" },
        athlete: { displayName: "P5", links: [{ href: "https://www.espn.com/nba/player/_/id/5/p5" }] } },
      { status: "Day-To-Day", details: { type: "Ankle" }, athlete: who("6") },
    ],
  }],
};
const rosters = { "10": { athletes: ["1", "2", "3", "4", "5", "6"].map(who) } };
const codes = (s: EspnSummary) =>
  Object.fromEntries(normalizeGame(s, injuries, rosters).home.players.map((p) => [p.id, p.availability.code]));

test("進行中：場上、板凳、未上場與傷病狀態", () => {
  const game = normalizeGame(summary("in"), injuries, rosters);
  assert.equal(game.status.label, "第 2 節 5:42");
  assert.equal(game.home.score, 50);
  assert.deepEqual(codes(summary("in")), {
    1: "on-court", 2: "played", 3: "bench", 4: "out", 5: "out", 6: "questionable",
  });
  const s = game.home.players[0].stats!;
  assert.deepEqual(
    [s.points, s.fg.pct, s.ft.made, s.rebounds, s.assists, s.steals, s.blocks, s.fouls],
    [9, 50, 2, 4, 3, 2, 1, 5],
  );
  assert.equal(game.home.players.find((p) => p.id === "5")?.injury?.part, "左膝蓋");
});

test("未開賽：依傷兵名單判斷，且不顯示比分", () => {
  const game = normalizeGame(summary("pre", 0), injuries, rosters);
  assert.equal(game.home.score, null);
  assert.equal(game.status.label, null);
  assert.deepEqual(codes(summary("pre", 0)), {
    1: "expected", 2: "expected", 3: "expected", 4: "expected", 5: "out", 6: "questionable",
  });
});

test("已結束：不套用目前的傷兵名單", () => {
  const game = normalizeGame(summary("post", 6), injuries, {});
  assert.equal(game.status.label, "終場（延長 2）");
  assert.deepEqual(game.home.players.map((p) => p.id), ["1", "2", "3", "4"]);
  assert.ok(game.home.players.every((p) => p.injury === null));
  assert.equal(game.home.players[3].availability.reason, "生病");
});

test("未開賽：預計回歸日在比賽日（美東）當天或之前時為待定", () => {
  const code = (returnDate: string) =>
    normalizeGame(
      summary("pre", 0),
      { injuries: [{ id: "10", injuries: [{ status: "Out", athlete: who("5"), details: { returnDate } }] }] },
      rosters,
    ).home.players.find((p) => p.id === "5")?.availability.code;
  assert.equal(code("2026-12-28"), "questionable");
  assert.equal(code("2026-12-29"), "out");
});
