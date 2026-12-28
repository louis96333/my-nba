import type { GameDetail, TeamDetail } from "@/lib/types";
import { Availability } from "./availability";
import { Avatar } from "./player-photo";

export function InjuryReport({ game }: { game: GameDetail }) {
  const ended = game.status.state === "post";
  return (
    <section aria-labelledby="injury-title">
      <h2 id="injury-title" className="mb-4 text-2xl font-bold">{ended ? "未出賽球員" : "傷病與出賽狀況"}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <TeamReport team={game.away} ended={ended} />
        <TeamReport team={game.home} ended={ended} />
      </div>
    </section>
  );
}

function TeamReport({ team, ended }: { team: TeamDetail; ended: boolean }) {
  const players = team.players.filter(
    (p) => p.injury || p.availability.code === "out" || p.availability.code === "questionable",
  );
  return (
    <div className="rounded-lg border-t-4 bg-panel p-4 sm:p-5" style={{ borderColor: team.color }}>
      <h3 className="mb-3 text-lg font-bold">{team.name}</h3>
      {players.length === 0 ? (
        <p className="text-muted">{ended ? "沒有未出賽紀錄" : "目前沒有傷病通報"}</p>
      ) : (
        <ul className="divide-y divide-line">
          {players.map((p) => (
            <li key={p.id} className="flex gap-3 py-3 first:pt-1 last:pb-0">
              <Avatar src={p.headshot} name={p.name} />
              <div className="min-w-0 flex-1 self-center">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-medium">{p.name}</span>
                <Availability player={p} />
              </div>
              {p.injury?.comment && <p lang="en" className="mt-1 text-sm text-muted">{p.injury.comment}</p>}
              {p.injury?.returnDate && (
                <p className="mt-1 text-sm text-muted tabular-nums">預計回歸：{p.injury.returnDate}</p>
              )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
