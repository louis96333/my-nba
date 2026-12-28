import type { GameState, Shooting, StatLine, TeamDetail } from "@/lib/types";
import { Availability } from "./availability";
import { Avatar } from "./player-photo";

const shot = (s: Shooting) => (
  <>
    {s.made}-{s.attempted}
    <span className="block text-xs text-muted">{s.pct === null ? "-" : `${s.pct.toFixed(1)}%`}</span>
  </>
);

const COLUMNS: { label: string; render: (s: StatLine) => React.ReactNode }[] = [
  { label: "時間", render: (s) => s.minutes },
  { label: "得分", render: (s) => <strong className="font-display text-2xl leading-none">{s.points}</strong> },
  { label: "命中率", render: (s) => shot(s.fg) },
  { label: "三分", render: (s) => shot(s.three) },
  { label: "罰球", render: (s) => shot(s.ft) },
  { label: "籃板", render: (s) => s.rebounds },
  { label: "助攻", render: (s) => s.assists },
  { label: "抄截", render: (s) => s.steals },
  { label: "阻攻", render: (s) => s.blocks },
  { label: "失誤", render: (s) => s.turnovers },
  { label: "犯規", render: (s) => s.fouls },
  { label: "+/-", render: (s) => s.plusMinus },
];

export function BoxScore({ team, state }: { team: TeamDetail; state: GameState }) {
  const columns = state === "pre" ? [] : COLUMNS;
  const sticky = "sticky left-0 z-10 bg-panel px-3 py-2 text-left font-normal";
  return (
    <section aria-labelledby={`box-${team.id}`}>
      <h2 id={`box-${team.id}`} className="rounded-t-lg px-4 py-3 text-xl font-bold text-white" style={{ backgroundColor: team.color }}>
        {team.name}{state === "pre" ? "球員名單" : "球員數據"}
      </h2>
      <div className="overflow-x-auto rounded-b-lg bg-panel">
        <table className="w-full text-right tabular-nums">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              <th scope="col" className={sticky}>球員</th>
              {columns.map((c) => (
                <th key={c.label} scope="col" className="whitespace-nowrap px-3 py-2 font-medium">{c.label}</th>
              ))}
              {state === "pre" && <th scope="col" className="px-3 py-2 font-medium">出賽狀況</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {team.players.map((p) => (
              <tr key={p.id}>
                <th scope="row" className={sticky}>
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:block"><Avatar src={p.headshot} name={p.name} /></span>
                    <span className="min-w-28">
                      <span className="block font-medium">{p.name}</span>
                      <span className="block text-xs text-muted">
                        {[p.jersey && `#${p.jersey}`, p.position, p.starter && "先發"].filter(Boolean).join(" ")}
                      </span>
                      {state === "in" && <Availability player={p} />}
                    </span>
                  </div>
                </th>
                {state === "pre" ? (
                  <td className="px-3 py-2"><Availability player={p} /></td>
                ) : p.stats ? (
                  columns.map((c) => (
                    <td key={c.label} className="whitespace-nowrap px-3 py-2">{c.render(p.stats!)}</td>
                  ))
                ) : (
                  <td colSpan={columns.length} className="px-3 py-2 text-left text-muted">
                    {state === "in" ? "尚無數據" : <Availability player={p} />}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          {team.totals && (
            <tfoot className="border-t border-line font-medium">
              <tr>
                <th scope="row" className={sticky}>全隊</th>
                {columns.map((c) => (
                  <td key={c.label} className="whitespace-nowrap px-3 py-2">{c.render(team.totals!)}</td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {team.players.length === 0 && <p className="mt-3 text-muted">目前沒有球員資料。</p>}
    </section>
  );
}
