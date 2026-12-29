import {
  normalizeEvent, normalizeGame,
  type EspnEvent, type EspnInjuries, type EspnRoster, type EspnSummary,
} from "./normalize";
import { easternDays } from "./day";
import { normalizeLeaders, STAT_FIELDS, STAT_KEYS, type EspnLeaders } from "./leaders";
import type { GameDetail, PlayerLeaders, Scoreboard } from "./types";

const BASE = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
const LEADERS_URL =
  "https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/statistics/byathlete?limit=1000";
const MAX_ENTRIES = 200;

export class UpstreamError extends Error {
  constructor(readonly status: number) {
    super(`ESPN 回應 ${status}`);
  }
}

/*
 * 使用行程內 TTL 快取而非 "use cache"：後者過期後可能先回傳舊值再更新，
 * 不適合即時比分。同一時間的相同請求會共用同一個 Promise。
 */
const cache = new Map<string, { expires: number; value: Promise<unknown> }>();

function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.value as Promise<T>;

  if (cache.size >= MAX_ENTRIES) {
    for (const [key, entry] of cache) if (entry.expires <= now) cache.delete(key);
    if (cache.size >= MAX_ENTRIES) cache.clear();
  }

  const value = load();
  const entry = { expires: now + ttlSeconds * 1000, value };
  cache.set(key, entry);
  value.catch(() => {
    if (cache.get(key) === entry) cache.delete(key);
  });
  return value;
}

async function fetchJson<T>(url: string, timeoutMs = 10_000): Promise<T> {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new UpstreamError(res.status);
  return res.json() as Promise<T>;
}

const get = <T>(path: string, ttlSeconds: number) =>
  cached(path, ttlSeconds, () => fetchJson<T>(BASE + path));

/** 原始回應有數 MB，因此只快取整理後的結果 */
export function getLeaders(): Promise<PlayerLeaders> {
  return cached("leaders", 1800, async () => {
    const [all, ...qualified] = await Promise.all([
      fetchJson<EspnLeaders>(`${LEADERS_URL}&isqualified=false`, 30_000),
      // 每項數據的排名資格不同，需依排序項目分別查詢
      ...STAT_KEYS.map((key) =>
        fetchJson<EspnLeaders>(`${LEADERS_URL}&sort=${STAT_FIELDS[key].join(".")}:desc`, 30_000),
      ),
    ]);
    return {
      ...normalizeLeaders(all, Object.fromEntries(STAT_KEYS.map((key, i) => [key, qualified[i]]))),
      updatedAt: new Date().toISOString(),
    };
  });
}

/** 開賽時間在 from（含）到 to（不含）之間的比賽 */
export async function getScoreboard(from: number, to: number): Promise<Scoreboard> {
  const days = await Promise.all(
    easternDays(from, to).map((day) => get<{ events?: EspnEvent[] }>(`/scoreboard?dates=${day}`, 5)),
  );
  return {
    games: days
      .flatMap((data) => data.events ?? [])
      .map(normalizeEvent)
      .filter((game) => {
        const tipOff = Date.parse(game.date);
        return tipOff >= from && tipOff < to;
      }),
    updatedAt: new Date().toISOString(),
  };
}

export async function getGame(id: string): Promise<GameDetail> {
  const summary = await get<EspnSummary>(`/summary?event=${id}`, 5);
  const comp = summary.header.competitions[0];
  const state = comp.status?.type?.state;

  // 已結束的比賽以當場紀錄為準，不需要目前的傷兵與球員名單
  const [injuries, ...rosters] =
    state === "post"
      ? [{} as EspnInjuries]
      : await Promise.all([
          get<EspnInjuries>("/injuries", 60),
          ...comp.competitors.map((c) => get<EspnRoster>(`/teams/${c.team.id}/roster`, 1800)),
        ]);

  return {
    ...normalizeGame(
      summary,
      injuries,
      Object.fromEntries(comp.competitors.map((c, i) => [c.team.id, rosters[i] ?? null])),
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function errorResponse(error: unknown) {
  if (error instanceof UpstreamError && (error.status === 404 || error.status === 400)) {
    return Response.json({ error: "找不到這場比賽" }, { status: 404 });
  }
  console.error(error);
  return Response.json({ error: "暫時無法取得 NBA 數據" }, { status: 502 });
}
