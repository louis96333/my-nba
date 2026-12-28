"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { GameDetail, TeamDetail } from "@/lib/types";
import { BoxScore } from "./box-score";
import { ErrorNotice, Loading, UpdatedAt } from "./feedback";
import { GameStatusText } from "./game-status";
import { InjuryReport } from "./injury-report";
import { usePolling } from "./use-polling";

const interval = (data: GameDetail | null) =>
  !data || data.status.state === "in" ? 10_000 : data.status.state === "pre" ? 60_000 : 300_000;

export function GameView() {
  const { id } = useParams<{ id: string }>();
  const { data: game, error, reload } = usePolling<GameDetail>(`/api/games/${id}`, interval);

  return (
    <>
      <Link href="/" className="mb-4 inline-block text-muted hover:text-chalk">返回賽程</Link>
      {error && <ErrorNotice message={error} stale={!!game} onRetry={reload} />}
      {!game && !error && <Loading />}
      {game && (
        <div className="space-y-8">
          <ScoreHeader game={game} />
          <InjuryReport game={game} />
          <BoxScore team={game.away} state={game.status.state} />
          <BoxScore team={game.home} state={game.status.state} />
          <UpdatedAt iso={game.updatedAt} seconds={interval(game) / 1000} />
        </div>
      )}
    </>
  );
}

function ScoreHeader({ game }: { game: GameDetail }) {
  const { away, home } = game;
  const periods = Math.max(4, away.linescores.length, home.linescores.length);
  return (
    <section aria-label="比分" className="rounded-xl border border-line bg-panel p-4 sm:p-6">
      <h1 className="sr-only">{away.name} 對 {home.name}</h1>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamBlock team={away} side="客隊" />
        <div className="text-center">
          {away.score !== null && home.score !== null && (
            <p className="mb-1 text-4xl font-bold tabular-nums sm:text-6xl">
              {away.score}<span className="mx-2 text-muted">:</span>{home.score}
            </p>
          )}
          <GameStatusText game={game} />
        </div>
        <TeamBlock team={home} side="主隊" />
      </div>
      {game.status.state !== "pre" && (
        <div className="mt-6 overflow-x-auto">
          <table className="mx-auto text-center tabular-nums">
            <caption className="sr-only">各節得分</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="px-3 py-1 text-left font-medium">球隊</th>
                {Array.from({ length: periods }, (_, i) => (
                  <th key={i} scope="col" className="px-3 py-1 font-medium">
                    {i < 4 ? i + 1 : `OT${i - 3}`}
                  </th>
                ))}
                <th scope="col" className="px-3 py-1 font-medium">總分</th>
              </tr>
            </thead>
            <tbody>
              {[away, home].map((team) => (
                <tr key={team.id}>
                  <th scope="row" className="whitespace-nowrap px-3 py-1 text-left font-medium">{team.name}</th>
                  {Array.from({ length: periods }, (_, i) => (
                    <td key={i} className="px-3 py-1">{team.linescores[i] ?? "-"}</td>
                  ))}
                  <td className="px-3 py-1 font-bold">{team.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function TeamBlock({ team, side }: { team: TeamDetail; side: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      {team.logo && <Image src={team.logo} alt="" width={72} height={72} className="size-14 sm:size-18" />}
      <p className="text-lg font-bold">{team.name}</p>
      <p className="text-sm text-muted tabular-nums">{side} {team.record}</p>
    </div>
  );
}
