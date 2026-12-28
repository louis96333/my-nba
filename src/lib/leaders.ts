import { teamColor } from "./color.ts";
import { headshotUrl } from "./headshots.ts";
import { teamName } from "./labels.ts";
import type { PlayerAverages, PlayerLeaders, StatKey } from "./types.ts";

/** 對應 ESPN 的 [分類, 欄位] */
export const STAT_FIELDS: Record<StatKey, [string, string]> = {
  points: ["offensive", "avgPoints"],
  rebounds: ["general", "avgRebounds"],
  assists: ["offensive", "avgAssists"],
  steals: ["defensive", "avgSteals"],
  blocks: ["defensive", "avgBlocks"],
};
export const STAT_KEYS = Object.keys(STAT_FIELDS) as StatKey[];

export interface EspnLeaders {
  requestedSeason?: { displayName?: string };
  categories: { name: string; names?: string[] }[];
  athletes: {
    athlete: {
      id: string;
      displayName: string;
      teamShortName?: string;
      teamName?: string;
      teams?: { color?: string }[];
      position?: { abbreviation?: string };
      headshot?: { href?: string };
    };
    categories: { name: string; values?: number[] }[];
  }[];
}

export function normalizeLeaders(
  all: EspnLeaders,
  qualifiedLists: Partial<Record<StatKey, EspnLeaders>>,
): Omit<PlayerLeaders, "updatedAt"> {
  const qualified = STAT_KEYS.map(
    (key) => [key, new Set(qualifiedLists[key]?.athletes.map((a) => a.athlete.id))] as const,
  );
  const column = (category: string, field: string) =>
    all.categories.find((c) => c.name === category)?.names?.indexOf(field) ?? -1;

  return {
    season: all.requestedSeason?.displayName ?? "",
    players: all.athletes.map(({ athlete, categories }): PlayerAverages => {
      const value = (category: string, field: string) =>
        categories.find((c) => c.name === category)?.values?.[column(category, field)] ?? 0;
      const abbr = athlete.teamShortName ?? "";
      return {
        id: athlete.id,
        name: athlete.displayName,
        team: teamName(abbr, athlete.teamName ?? abbr),
        teamAbbr: abbr,
        color: teamColor(athlete.teams?.[0]?.color),
        position: athlete.position?.abbreviation ?? null,
        headshot: headshotUrl(athlete.id, athlete.headshot?.href),
        games: value("general", "gamesPlayed"),
        averages: Object.fromEntries(
          STAT_KEYS.map((key) => [key, value(...STAT_FIELDS[key])]),
        ) as Record<StatKey, number>,
        qualified: qualified.filter(([, ids]) => ids.has(athlete.id)).map(([key]) => key),
      };
    }),
  };
}

export interface RankedPlayer {
  player: PlayerAverages;
  rank: number;
}

/** 依場均數據由高到低排名，數據相同者同名次 */
export function rankPlayers(players: PlayerAverages[], key: StatKey): RankedPlayer[] {
  const sorted = [...players].sort((a, b) => b.averages[key] - a.averages[key]);
  let rank = 0;
  return sorted.map((player, i) => {
    if (i === 0 || player.averages[key] !== sorted[i - 1].averages[key]) rank = i + 1;
    return { player, rank };
  });
}
