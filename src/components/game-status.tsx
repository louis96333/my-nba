import type { GameSummary } from "@/lib/types";

export function GameStatusText({ game }: { game: Pick<GameSummary, "status" | "date"> }) {
  const { state, label } = game.status;
  if (state === "in") {
    return (
      <span className="inline-flex items-center gap-2 font-semibold text-live tabular-nums">
        <span aria-hidden className="size-2 rounded-full bg-live motion-safe:animate-pulse" />
        {label}
      </span>
    );
  }
  const tipOff = new Date(game.date).toLocaleString("zh-TW", {
    month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  return <span className="text-muted tabular-nums">{label ?? `${tipOff} 開賽`}</span>;
}
