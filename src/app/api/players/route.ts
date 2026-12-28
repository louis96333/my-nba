import { connection } from "next/server";
import { errorResponse, getLeaders } from "@/lib/espn";

export async function GET() {
  await connection();
  try {
    return Response.json(await getLeaders());
  } catch (error) {
    return errorResponse(error);
  }
}
