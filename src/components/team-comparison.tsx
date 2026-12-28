import type { StatLine, TeamDetail } from "@/lib/types";

const percent = (v: number) => `${v.toFixed(1)}%`;

const ROWS: { label: string; value: (s: StatLine) => number; format?: (v: number) => string }[] = [
  { label: "命中率", value: (s) => s.fg.pct ?? 0, format: percent },
  { label: "三分命中率", value: (s) => s.three.pct ?? 0, format: percent },
  { label: "罰球命中率", value: (s) => s.ft.pct ?? 0, format: percent },
  { label: "籃板", value: (s) => s.rebounds },
  { label: "助攻", value: (s) => s.assists },
  { label: "抄截", value: (s) => s.steals },
  { label: "阻攻", value: (s) => s.blocks },
  { label: "犯規", value: (s) => s.fouls },
];

/** 兩隊數據由中線向外延伸，長度以該項較高的一隊為滿格 */
export function TeamComparison({ away, home }: { away: TeamDetail; home: TeamDetail }) {
  if (!away.totals || !home.totals) return null;
  const { totals: a } = away;
  const { totals: h } = home;
  return (
    <section aria-labelledby="compare-title">
      <h2 id="compare-title" className="mb-4 text-2xl font-bold">團隊對比</h2>
      <div className="rounded-lg bg-panel px-4 py-5 sm:px-8">
        <div className="mb-3 flex justify-between font-bold">
          <span>{away.name}</span>
          <span>{home.name}</span>
        </div>
        <dl className="space-y-3">
          {ROWS.map(({ label, value, format = String }) => {
            const [x, y] = [value(a), value(h)];
            const max = Math.max(x, y) || 1;
            return (
              <div key={label} className="grid grid-cols-[1fr_6rem_1fr] items-center">
                <dt className="order-2 text-center text-sm text-muted">{label}</dt>
                <dd className="order-1 flex items-center gap-3">
                  <Value text={format(x)} strong={x > y} />
                  <Bar width={x / max} color={away.color} className="justify-end" />
                </dd>
                <dd className="order-3 flex flex-row-reverse items-center gap-3">
                  <Value text={format(y)} strong={y > x} right />
                  <Bar width={y / max} color={home.color} />
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

function Value({ text, strong, right }: { text: string; strong: boolean; right?: boolean }) {
  return (
    <span className={`w-16 shrink-0 font-display text-2xl leading-none tabular-nums ${strong ? "font-bold" : "font-medium text-muted"} ${right ? "text-right" : ""}`}>
      {text}
    </span>
  );
}

function Bar({ width, color, className = "" }: { width: number; color: string; className?: string }) {
  return (
    <span aria-hidden className={`flex h-3 flex-1 ${className}`}>
      <span className="transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${width * 100}%`, backgroundColor: color }} />
    </span>
  );
}
