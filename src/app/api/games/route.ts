import type { NextRequest } from "next/server";
import { errorResponse, getScoreboard } from "@/lib/espn";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (date && !/^\d{8}$/.test(date)) {
    return Response.json({ error: "日期格式應為 YYYYMMDD" }, { status: 400 });
  }
  try {
    return Response.json(await getScoreboard(date));
  } catch (error) {
    return errorResponse(error);
  }
}
