import type { Metadata } from "next";
import { Suspense } from "react";
import { GameView } from "@/components/game-view";
import { Loading } from "@/components/feedback";

export const metadata: Metadata = { title: "單場數據" };

export default function GamePage() {
  return (
    <Suspense fallback={<Loading />}>
      <GameView />
    </Suspense>
  );
}
