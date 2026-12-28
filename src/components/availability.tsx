import type { AvailabilityCode, Player } from "@/lib/types";

const COLORS: Record<AvailabilityCode, string> = {
  "on-court": "text-live",
  played: "text-muted",
  bench: "text-muted",
  expected: "text-ok",
  questionable: "text-warn",
  out: "text-out",
};

export function Availability({ player }: { player: Player }) {
  const { code, label, reason } = player.availability;
  return (
    <span className={`text-sm font-medium ${COLORS[code]}`}>
      {label}{reason && `（${reason}）`}
    </span>
  );
}
