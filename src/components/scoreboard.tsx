"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { GameSummary, Scoreboard as ScoreboardData, TeamScore } from "@/lib/types";
import { ErrorNotice, Loading, UpdatedAt } from "./feedback";
import { GameStatusText } from "./game-status";
import { usePolling } from "./use-polling";

const interval = (data: ScoreboardData | null) =>
  !data || data.games.some((g) => g.status.state === "in") ? 10_000 : 60_000;

const ORDER = { in: 0, pre: 1, post: 2 };

function toUtc(date: string) {
  return new Date(Date.UTC(+date.slice(0, 4), +date.slice(4, 6) - 1, +date.slice(6, 8)));
}

function shift(date: string, days: number) {
  const d = toUtc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10).replaceAll("-", "");
}

export function Scoreboard() {
  const param = useSearchParams().get("date");
  const { data, error, reload } = usePolling<ScoreboardData>(
    param ? `/api/games?date=${encodeURIComponent(param)}` : "/api/games",
    interval,
  );
  const date = data?.date ?? (param && /^\d{8}$/.test(param) ? param : null);
  const games = data && [...data.games].sort((a, b) => ORDER[a.status.state] - ORDER[b.status.state]);
  const navClass = "rounded-md bg-panel px-3 py-2 font-medium hover:bg-raised";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {date
              ? toUtc(date).toLocaleDateString("zh-TW", {
                  timeZone: "UTC", year: "numeric", month: "long", day: "numeric", weekday: "short",
                })
              : "賽程"}
          </h1>
          <p className="mt-1 text-sm text-muted">日期為美國東部時間，開賽時間為你的當地時間</p>
        </div>
        <nav aria-label="切換日期" className="flex gap-2">
          {date && <Link className={navClass} href={`/?date=${shift(date, -1)}`}>前一天</Link>}
          <Link className={navClass} href="/">最新賽程</Link>
          {date && <Link className={navClass} href={`/?date=${shift(date, 1)}`}>後一天</Link>}
        </nav>
      </div>

      {error && <ErrorNotice message={error} stale={!!data} onRetry={reload} />}
      {!data && !error && <Loading />}
      {games?.length === 0 && (
        <p className="py-16 text-center text-muted">這一天沒有比賽，請切換到其他日期。</p>
      )}
      {games && games.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => <GameCard key={game.id} game={game} />)}
        </ul>
      )}
      {data && <div className="mt-6"><UpdatedAt iso={data.updatedAt} seconds={interval(data) / 1000} /></div>}
    </>
  );
}

function GameCard({ game }: { game: GameSummary }) {
  return (
    <li>
      <Link
        href={`/games/${game.id}`}
        className={`block rounded-xl border bg-panel p-4 hover:bg-raised ${game.status.state === "in" ? "border-live/60" : "border-line"}`}
      >
        <div className="mb-3 text-sm"><GameStatusText game={game} /></div>
        <TeamRow team={game.away} rival={game.home} final={game.status.state === "post"} />
        <TeamRow team={game.home} rival={game.away} final={game.status.state === "post"} />
      </Link>
    </li>
  );
}

function TeamRow({ team, rival, final }: { team: TeamScore; rival: TeamScore; final: boolean }) {
  const lost = final && (team.score ?? 0) < (rival.score ?? 0);
  return (
    <div className="flex items-center gap-3 py-1.5">
      {team.logo && <Image src={team.logo} alt="" width={36} height={36} />}
      <span className="font-semibold">{team.name}</span>
      <span className="text-sm text-muted tabular-nums">{team.record}</span>
      <span className={`ml-auto text-2xl font-bold tabular-nums ${lost ? "text-muted" : ""}`}>
        {team.score}
      </span>
    </div>
  );
}
