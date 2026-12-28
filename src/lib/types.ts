export type GameState = "pre" | "in" | "post";

export interface GameStatus {
  state: GameState;
  /** 顯示用文字；未開賽時為 null，由前端依使用者時區顯示開賽時間 */
  label: string | null;
}

export interface TeamScore {
  id: string;
  abbr: string;
  name: string;
  logo: string | null;
  /** 球隊代表色，已確保白字可讀 */
  color: string;
  /** 未開賽時為 null */
  score: number | null;
  record: string | null;
  linescores: string[];
}

export interface GameSummary {
  id: string;
  date: string;
  status: GameStatus;
  home: TeamScore;
  away: TeamScore;
}

export interface Shooting {
  made: number;
  attempted: number;
  /** 沒有出手時為 null */
  pct: number | null;
}

export interface StatLine {
  minutes: string;
  points: number;
  fg: Shooting;
  three: Shooting;
  ft: Shooting;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  fouls: number;
  plusMinus: string;
}

export type AvailabilityCode =
  | "on-court"
  | "played"
  | "bench"
  | "expected"
  | "questionable"
  | "out";

export interface Injury {
  status: string;
  part: string | null;
  returnDate: string | null;
  comment: string | null;
}

export interface Player {
  id: string;
  name: string;
  jersey: string | null;
  position: string | null;
  headshot: string | null;
  starter: boolean;
  availability: { code: AvailabilityCode; label: string; reason: string | null };
  injury: Injury | null;
  stats: StatLine | null;
}

export interface TeamDetail extends TeamScore {
  players: Player[];
  totals: StatLine | null;
}

export interface GameDetail {
  id: string;
  date: string;
  status: GameStatus;
  home: TeamDetail;
  away: TeamDetail;
  updatedAt: string;
}

export interface Scoreboard {
  /** 美國賽程日 YYYYMMDD */
  date: string;
  games: GameSummary[];
  updatedAt: string;
}

export type StatKey = "points" | "rebounds" | "assists" | "steals" | "blocks";

export interface PlayerAverages {
  id: string;
  name: string;
  team: string;
  teamAbbr: string;
  color: string;
  position: string | null;
  headshot: string | null;
  games: number;
  averages: Record<StatKey, number>;
  /** 符合排名資格的項目 */
  qualified: StatKey[];
}

export interface PlayerLeaders {
  season: string;
  players: PlayerAverages[];
  updatedAt: string;
}
