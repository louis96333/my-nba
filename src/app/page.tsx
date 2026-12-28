import { Suspense } from "react";
import { Scoreboard } from "@/components/scoreboard";
import { Loading } from "@/components/feedback";

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <Scoreboard />
    </Suspense>
  );
}
