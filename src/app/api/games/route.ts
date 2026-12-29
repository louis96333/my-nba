import type { NextRequest } from "next/server";
import { errorResponse, getScoreboard } from "@/lib/espn";

const MAX_RANGE = 26 * 60 * 60 * 1000; // 一天，並保留日光節約時間切換的餘裕
const MAX_TIME = Date.UTC(2100, 0, 1);

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const from = Number(params.get("from") ?? NaN);
  const to = Number(params.get("to") ?? NaN);
  if (!(from >= 0 && to > from && to - from <= MAX_RANGE && to <= MAX_TIME)) {
    return Response.json({ error: "日期範圍不正確" }, { status: 400 });
  }
  try {
    return Response.json(await getScoreboard(from, to));
  } catch (error) {
    return errorResponse(error);
  }
}
