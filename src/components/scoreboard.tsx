"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { localDay, localDayRange } from "@/lib/day";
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

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  toUtc(date).toLocaleDateString("zh-TW", { timeZone: "UTC", ...options });

export function Scoreboard() {
  const param = useSearchParams().get("date");
  // 每次更新時重新計算，頁面開著跨過午夜也會換到新的一天
  const today = localDay(new Date());
  const date = param && /^\d{8}$/.test(param) ? param : today;
  const { from, to } = localDayRange(date);
  const { data, error, reload } = usePolling<ScoreboardData>(
    `/api/games?from=${from}&to=${to}`,
    interval,
  );
  const games = data && [...data.games].sort((a, b) => ORDER[a.status.state] - ORDER[b.status.state]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="font-display text-5xl font-bold leading-none">
          {format(date, { month: "long", day: "numeric" })}
          {games && games.length > 0 && (
            <span className="ml-4 font-sans text-base font-medium text-muted">{games.length} 場比賽</span>
          )}
        </h1>
        {date !== today && <Link href="/" className="font-medium underline underline-offset-4 hover:text-live">回到今天</Link>}
      </div>

      <DateStrip date={date} today={today} />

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
      {data && (
        <div className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-1">
          <p className="text-sm text-muted">日期與開賽時間皆為你的當地時間</p>
          <UpdatedAt iso={data.updatedAt} seconds={interval(data) / 1000} />
        </div>
      )}
    </>
  );
}

function DateStrip({ date, today }: { date: string; today: string }) {
  // 今天使用不帶日期的網址，隔天重新整理時才不會停在舊日期
  const hrefFor = (day: string) => (day === today ? "/" : `/?date=${day}`);
  return (
    <nav aria-label="切換日期" className="mb-8 grid grid-cols-[2.75rem_repeat(5,1fr)_2.75rem] border-y border-line sm:grid-cols-[3.5rem_repeat(7,1fr)_3.5rem]">
      <DayArrow href={hrefFor(shift(date, -1))} label="前一天" path="M15 5l-7 7 7 7" />
      {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
        const day = shift(date, offset);
        return (
          <Link
            key={day}
            href={hrefFor(day)}
            scroll={false}
            aria-current={offset === 0 ? "date" : undefined}
            className={`${Math.abs(offset) === 3 ? "hidden sm:flex" : "flex"} flex-col items-center py-2.5 text-muted hover:bg-raised hover:text-ink aria-[current=date]:bg-ink aria-[current=date]:text-white`}
          >
            <span className="text-xs sm:text-sm">{format(day, { weekday: "short" })}</span>
            <span className="font-display text-xl font-bold leading-tight sm:text-2xl">
              {+day.slice(4, 6)}/{+day.slice(6, 8)}
            </span>
          </Link>
        );
      })}
      <DayArrow href={hrefFor(shift(date, 1))} label="後一天" path="M9 5l7 7-7 7" />
    </nav>
  );
}

function DayArrow({ href, label, path }: { href: string; label: string; path: string }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-label={label}
      title={label}
      className="flex items-center justify-center hover:bg-raised active:bg-line"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </Link>
  );
}

function GameCard({ game }: { game: GameSummary }) {
  const { home, away } = game;
  return (
    <li>
      <Link
        href={`/games/${game.id}`}
        className="block overflow-hidden rounded-lg bg-panel shadow-[0_1px_2px_rgb(18_23_30/0.12)] transition-shadow hover:shadow-[0_6px_18px_rgb(18_23_30/0.18)]"
      >
        <div className="px-4 pb-2 pt-3 text-sm"><GameStatusText game={game} /></div>
        <TeamRow team={away} rival={home} />
        <TeamRow team={home} rival={away} />
      </Link>
    </li>
  );
}

/** 只有領先（或獲勝）的一方，比分會填上球隊色 */
function TeamRow({ team, rival }: { team: TeamScore; rival: TeamScore }) {
  const leading = (team.score ?? 0) > (rival.score ?? 0);
  return (
    <div className="flex h-16 items-center gap-3 border-t border-line pl-4">
      {team.logo && <Image src={team.logo} alt="" width={40} height={40} />}
      <span>
        <span className={`block text-lg leading-tight ${leading ? "font-bold" : "font-medium"}`}>{team.name}</span>
        <span className="block text-xs text-muted tabular-nums">{team.record}</span>
      </span>
      {team.score !== null && (
        <span
          style={leading ? { backgroundColor: team.color } : undefined}
          className={`ml-auto flex h-full w-24 items-center justify-center font-display text-4xl tabular-nums ${leading ? "font-bold text-white" : "font-medium text-muted"}`}
        >
          <span key={team.score} className="motion-safe:animate-score">{team.score}</span>
        </span>
      )}
    </div>
  );
}
