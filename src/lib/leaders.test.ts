import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeLeaders, rankPlayers, type EspnLeaders } from "./leaders.ts";

const list = (rows: [string, number, number][]): EspnLeaders => ({
  requestedSeason: { displayName: "2026-27" },
  categories: [
    { name: "general", names: ["gamesPlayed", "avgRebounds"] },
    { name: "offensive", names: ["avgPoints", "avgAssists"] },
    { name: "defensive", names: ["avgSteals", "avgBlocks"] },
  ],
  athletes: rows.map(([id, points, assists]) => ({
    athlete: { id, displayName: `P${id}`, teamShortName: "LAL" },
    categories: [
      { name: "general", values: [20, 5] },
      { name: "offensive", values: [points, assists] },
      { name: "defensive", values: [2, 1] },
    ],
  })),
});

test("場均數據與排名：所有球員都有名次，同分同名次", () => {
  const all = list([["1", 20, 1], ["2", 40, 9], ["3", 30, 2], ["4", 30, 3]]);
  const { players, season } = normalizeLeaders(all, {
    points: list([["1", 20, 1], ["3", 30, 2], ["4", 30, 3]]),
    assists: all,
  });
  assert.equal(season, "2026-27");
  assert.equal(players[0].team, "湖人");
  assert.equal(players[0].games, 20);
  assert.deepEqual(players[0].averages, { points: 20, rebounds: 5, assists: 1, steals: 2, blocks: 1 });
  const ranks = (key: "points" | "assists") =>
    rankPlayers(players, key).map((r) => [r.player.id, r.rank]);
  assert.deepEqual(players.map((p) => p.qualified.includes("points")), [true, false, true, true]);
  assert.deepEqual(ranks("points"), [["2", 1], ["3", 2], ["4", 2], ["1", 4]]);
  assert.deepEqual(ranks("assists"), [["2", 1], ["4", 2], ["3", 3], ["1", 4]]);
});
