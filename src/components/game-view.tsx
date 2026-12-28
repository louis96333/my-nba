"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { GameDetail, TeamDetail } from "@/lib/types";
import { BoxScore } from "./box-score";
import { ErrorNotice, Loading, UpdatedAt } from "./feedback";
import { GameStatusText } from "./game-status";
import { InjuryReport } from "./injury-report";
import { TeamComparison } from "./team-comparison";
import { usePolling } from "./use-polling";

const interval = (data: GameDetail | null) =>
  !data || data.status.state === "in" ? 10_000 : data.status.state === "pre" ? 60_000 : 300_000;

export function GameView() {
  const { id } = useParams<{ id: string }>();
  const { data: game, error, reload } = usePolling<GameDetail>(`/api/games/${id}`, interval);

  return (
    <>
      <Link href="/" className="mb-4 inline-block font-medium underline underline-offset-4 hover:text-live">返回賽程</Link>
      {error && <ErrorNotice message={error} stale={!!game} onRetry={reload} />}
      {!game && !error && <Loading />}
      {game && (
        <div className="space-y-12">
          <ScoreHeader game={game} />
          <TeamComparison away={game.away} home={game.home} />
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
  return (
    <section aria-label="比分" className="overflow-hidden rounded-lg bg-panel shadow-[0_1px_2px_rgb(18_23_30/0.12)]">
      <h1 className="sr-only">{away.name} 對 {home.name}</h1>
      <div className="relative text-white" style={{ backgroundColor: home.color }}>
        <div className="split-edge" />
        <div className="split-away" style={{ backgroundColor: away.color }} />
        <div className="relative grid grid-cols-2">
          <TeamSide team={away} rival={home} side="客隊" />
          <TeamSide team={home} rival={away} side="主隊" mirrored />
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 px-4 py-5">
        <div className="text-lg"><GameStatusText game={game} /></div>
        {game.status.state !== "pre" && <LineScore away={away} home={home} />}
      </div>
    </section>
  );
}

function TeamSide({ team, rival, side, mirrored = false }: {
  team: TeamDetail;
  rival: TeamDetail;
  side: string;
  mirrored?: boolean;
}) {
  const leading = (team.score ?? 0) > (rival.score ?? 0);
  return (
    <div className={`flex flex-col items-center justify-between gap-3 px-5 py-6 sm:px-10 sm:py-10 ${mirrored ? "sm:flex-row-reverse" : "sm:flex-row"}`}>
      <div className={`flex flex-col items-center gap-2 ${mirrored ? "sm:items-end" : "sm:items-start"}`}>
        {team.logo && (
          <span className="flex size-16 items-center justify-center rounded-full bg-white sm:size-20">
            <Image src={team.logo} alt="" width={64} height={64} className="size-12 sm:size-16" />
          </span>
        )}
        <p className="text-2xl font-bold leading-tight sm:text-3xl">{team.name}</p>
        <p className="text-sm tabular-nums">{side} {team.record}</p>
      </div>
      {team.score !== null && (
        <p className={`font-display text-7xl leading-none tabular-nums sm:text-8xl lg:text-9xl ${leading ? "font-bold" : "font-medium"}`}>
          <span key={team.score} className="inline-block motion-safe:animate-score">{team.score}</span>
        </p>
      )}
    </div>
  );
}

function LineScore({ away, home }: { away: TeamDetail; home: TeamDetail }) {
  const periods = Math.max(4, away.linescores.length, home.linescores.length);
  const best = (i: number, team: TeamDetail, rival: TeamDetail) =>
    Number(team.linescores[i]) > Number(rival.linescores[i]);
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="text-center tabular-nums">
        <caption className="sr-only">各節得分</caption>
        <thead className="text-sm text-muted">
          <tr>
            <th scope="col" className="px-3 py-1 text-left font-medium">球隊</th>
            {Array.from({ length: periods }, (_, i) => (
              <th key={i} scope="col" className="px-3 py-1 font-medium sm:px-5">{i < 4 ? i + 1 : `OT${i - 3}`}</th>
            ))}
            <th scope="col" className="px-3 py-1 font-medium sm:px-5">總分</th>
          </tr>
        </thead>
        <tbody className="font-display text-xl">
          {[[away, home], [home, away]].map(([team, rival]) => (
            <tr key={team.id}>
              <th scope="row" className="whitespace-nowrap px-3 py-1 text-left font-sans text-base font-medium">{team.name}</th>
              {Array.from({ length: periods }, (_, i) => (
                <td key={i} className={`px-3 py-1 sm:px-5 ${best(i, team, rival) ? "font-bold" : "font-medium text-muted"}`}>
                  {team.linescores[i] ?? "-"}
                </td>
              ))}
              <td className="px-3 py-1 font-bold sm:px-5">{team.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
