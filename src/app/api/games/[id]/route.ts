import type { NextRequest } from "next/server";
import { errorResponse, getGame } from "@/lib/espn";

export async function GET(_request: NextRequest, ctx: RouteContext<"/api/games/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "比賽編號格式錯誤" }, { status: 400 });
  }
  try {
    return Response.json(await getGame(id));
  } catch (error) {
    return errorResponse(error);
  }
}
