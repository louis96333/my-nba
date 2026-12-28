import type { Metadata } from "next";
import { PlayerRankings } from "@/components/player-rankings";

export const metadata: Metadata = { title: "球員排名" };

export default function PlayersPage() {
  return <PlayerRankings />;
}
