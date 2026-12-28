import { teamColor } from "./color.ts";
import { headshotUrl } from "./headshots.ts";
import { injuryPart, reasonLabel, teamName } from "./labels.ts";
import type {
  GameDetail, GameState, GameStatus, GameSummary, Injury, Player,
  Shooting, StatLine, TeamDetail, TeamScore,
} from "./types.ts";

/* ESPN 回傳的欄位（只列出有用到的，且都可能缺漏） */
interface EspnStatus {
  period?: number;
  displayClock?: string;
  type?: { name?: string; state?: string; shortDetail?: string };
}
interface EspnCompetitor {
  homeAway?: string;
  score?: string;
  team: {
    id: string;
    abbreviation: string;
    shortDisplayName?: string;
    name?: string;
    displayName?: string;
    logo?: string;
    color?: string;
    logos?: { href: string }[];
  };
  linescores?: { displayValue?: string }[];
  records?: { type?: string; name?: string; summary?: string }[];
  record?: { type?: string; name?: string; summary?: string }[];
}
export interface EspnEvent {
  id: string;
  date: string;
  status?: EspnStatus;
  competitions: { status?: EspnStatus; date?: string; competitors: EspnCompetitor[] }[];
}
interface EspnAthlete {
  id?: string;
  displayName: string;
  jersey?: string;
  position?: { abbreviation?: string };
  headshot?: { href?: string };
  links?: { href?: string }[];
}
interface EspnBoxAthlete {
  active?: boolean;
  starter?: boolean;
  didNotPlay?: boolean;
  reason?: string;
  athlete: EspnAthlete;
  stats?: string[];
}
interface EspnInjury {
  status?: string;
  shortComment?: string;
  athlete: EspnAthlete;
  details?: { type?: string; side?: string; returnDate?: string };
}
export interface EspnSummary {
  header: EspnEvent;
  boxscore?: {
    players?: {
      team: { id: string };
      statistics: { names?: string[]; athletes?: EspnBoxAthlete[]; totals?: string[] }[];
    }[];
  };
}
export interface EspnInjuries {
  injuries?: { id: string; injuries?: EspnInjury[] }[];
}
export interface EspnRoster {
  athletes?: EspnAthlete[];
}

function parseStatus(status?: EspnStatus): GameStatus {
  const raw = status?.type?.state;
  const state: GameState = raw === "in" || raw === "post" ? raw : "pre";
  const name = status?.type?.name ?? "";
  const period = status?.period ?? 0;
  const ot = period > 5 ? `延長 ${period - 4}` : "延長賽";
  const periodName = period > 4 ? ot : `第 ${period} 節`;

  if (name === "STATUS_POSTPONED") return { state, label: "延期" };
  if (name === "STATUS_CANCELED") return { state, label: "取消" };
  if (state === "pre") return { state, label: null };
  if (state === "post") return { state, label: period > 4 ? `終場（${ot}）` : "終場" };
  if (name === "STATUS_HALFTIME") return { state, label: "中場休息" };
  if (name === "STATUS_END_PERIOD") return { state, label: `${periodName}結束` };
  return { state, label: `${periodName} ${status?.displayClock ?? ""}`.trim() };
}

function parseTeam(c: EspnCompetitor, state: GameState): TeamScore {
  const records = c.records ?? c.record ?? [];
  const score = Number(c.score);
  return {
    id: c.team.id,
    abbr: c.team.abbreviation,
    name: teamName(
      c.team.abbreviation,
      c.team.shortDisplayName ?? c.team.name ?? c.team.displayName ?? c.team.abbreviation,
    ),
    logo: c.team.logo ?? c.team.logos?.[0]?.href ?? null,
    color: teamColor(c.team.color),
    score: state === "pre" || c.score == null || Number.isNaN(score) ? null : score,
    record: (records.find((r) => r.type === "total") ?? records[0])?.summary ?? null,
    linescores: (c.linescores ?? []).map((l) => l.displayValue ?? "-"),
  };
}

function sides(competitors: EspnCompetitor[]) {
  const home = competitors.find((c) => c.homeAway === "home");
  const away = competitors.find((c) => c.homeAway === "away");
  if (!home || !away) throw new Error("ESPN 回傳的對戰隊伍不完整");
  return { home, away };
}

export function normalizeEvent(event: EspnEvent): GameSummary {
  const comp = event.competitions[0];
  const status = parseStatus(comp.status ?? event.status);
  const { home, away } = sides(comp.competitors);
  return {
    id: event.id,
    date: event.date ?? comp.date ?? "",
    status,
    home: parseTeam(home, status.state),
    away: parseTeam(away, status.state),
  };
}

function shooting(value?: string): Shooting {
  const [made = 0, attempted = 0] = (value ?? "").split("-").map((n) => Number(n) || 0);
  return { made, attempted, pct: attempted ? (made / attempted) * 100 : null };
}

function parseStats(names: string[], stats?: string[]): StatLine | null {
  if (!stats?.length) return null;
  const get = (name: string) => stats[names.indexOf(name)];
  const num = (name: string) => Number(get(name)) || 0;
  return {
    minutes: get("MIN") ?? "",
    points: num("PTS"),
    fg: shooting(get("FG")),
    three: shooting(get("3PT")),
    ft: shooting(get("FT")),
    rebounds: num("REB"),
    assists: num("AST"),
    steals: num("STL"),
    blocks: num("BLK"),
    turnovers: num("TO"),
    fouls: num("PF"),
    plusMinus: get("+/-") ?? "",
  };
}

/** 聯盟傷兵名單的 athlete 沒有 id，需從球員頁連結取出 */
const athleteId = (a: EspnAthlete) =>
  a.id ?? a.links?.map((l) => l.href?.match(/\/id\/(\d+)/)?.[1]).find(Boolean) ?? a.displayName;

function parseInjury(i: EspnInjury): Injury {
  return {
    status: i.status ?? "",
    part: injuryPart(i.details?.type, i.details?.side),
    returnDate: i.details?.returnDate ?? null,
    comment: i.shortComment ?? null,
  };
}

function availability(
  state: GameState,
  injury: Injury | null,
  box: EspnBoxAthlete | undefined,
  hasPlayed: boolean,
  gameDay: string,
): Player["availability"] {
  if (state !== "pre" && hasPlayed) {
    return state === "in" && box?.active
      ? { code: "on-court", label: "場上", reason: null }
      : { code: "played", label: state === "in" ? "板凳・已上場" : "已出賽", reason: null };
  }
  if (state === "post") {
    return { code: "out", label: "未出賽", reason: box?.reason ? reasonLabel(box.reason) : null };
  }
  const coach = box?.reason?.toUpperCase() === "COACH'S DECISION";
  if (state === "in" && box?.didNotPlay && !coach) {
    return { code: "out", label: "不出賽", reason: box.reason ? reasonLabel(box.reason) : null };
  }
  if (injury) {
    if (state === "pre" && injury.returnDate && injury.returnDate <= gameDay) {
      return { code: "questionable", label: "出賽待定", reason: injury.part };
    }
    // Day-To-Day、Questionable 等都還未確定；只有這些狀態代表確定缺陣
    return /^(out|suspension|injured reserve)/i.test(injury.status)
      ? { code: "out", label: "不出賽", reason: injury.part }
      : { code: "questionable", label: "出賽待定", reason: injury.part };
  }
  return state === "in"
    ? { code: "bench", label: "尚未上場", reason: null }
    : { code: "expected", label: "預計可出賽", reason: null };
}

const ORDER = { "on-court": 0, played: 0, bench: 1, expected: 1, questionable: 2, out: 3 };

function parseTeamDetail(
  competitor: EspnCompetitor,
  state: GameState,
  summary: EspnSummary,
  injuries: EspnInjuries,
  roster: EspnRoster | null,
  gameDay: string,
): TeamDetail {
  const team = parseTeam(competitor, state);
  const block = summary.boxscore?.players?.find((p) => p.team.id === team.id)?.statistics[0];
  const names = block?.names ?? [];
  const box = new Map((block?.athletes ?? []).map((a) => [athleteId(a.athlete), a]));

  // 傷兵名單是「目前」狀態，不能套用到已結束的比賽
  const injured = new Map(
    state === "post"
      ? []
      : (injuries.injuries?.find((t) => t.id === team.id)?.injuries ?? []).map(
          (i) => [athleteId(i.athlete), i] as const,
        ),
  );

  const athletes = new Map<string, EspnAthlete>();
  for (const a of roster?.athletes ?? []) athletes.set(athleteId(a), a);
  for (const [id, i] of injured) if (!athletes.has(id)) athletes.set(id, i.athlete);
  for (const [id, b] of box) athletes.set(id, b.athlete);

  const players = [...athletes].map(([id, a]): Player => {
    const b = box.get(id);
    const line = parseStats(names, b?.stats);
    const hasPlayed = !!line && !b?.didNotPlay && !/^(0+(:00)?|-*)$/.test(line.minutes);
    const raw = injured.get(id);
    const injury = raw ? parseInjury(raw) : null;
    return {
      id,
      name: a.displayName,
      jersey: a.jersey ?? null,
      position: a.position?.abbreviation ?? null,
      headshot: headshotUrl(id, a.headshot?.href),
      starter: b?.starter ?? false,
      availability: availability(state, injury, b, hasPlayed, gameDay),
      injury,
      stats: hasPlayed || (state === "in" && b?.active) ? line : null,
    };
  });
  players.sort(
    (x, y) =>
      Number(y.starter) - Number(x.starter) ||
      ORDER[x.availability.code] - ORDER[y.availability.code],
  );

  return { ...team, players, totals: state === "pre" ? null : parseStats(names, block?.totals) };
}

export function normalizeGame(
  summary: EspnSummary,
  injuries: EspnInjuries,
  rosters: Record<string, EspnRoster | null>,
): Omit<GameDetail, "updatedAt"> {
  const comp = summary.header.competitions[0];
  const status = parseStatus(comp.status);
  const { home, away } = sides(comp.competitors);
  const date = comp.date ?? summary.header.date ?? "";
  // 傷兵的預計回歸日以美國日期表示，比較前先把開賽時間換成美東日期
  const gameDay = date
    ? new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(date))
    : "";
  const detail = (c: EspnCompetitor) =>
    parseTeamDetail(c, status.state, summary, injuries, rosters[c.team.id] ?? null, gameDay);
  return {
    id: summary.header.id,
    date,
    status,
    home: detail(home),
    away: detail(away),
  };
}
