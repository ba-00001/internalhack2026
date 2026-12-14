import { NextResponse } from "next/server";
import { getPilotEvent, listChallenges, organizerStats } from "@/lib/projects";

export async function GET() {
  const event = await getPilotEvent();
  const challenges = await listChallenges();
  const stats = await organizerStats();
  return NextResponse.json({ event, challenges, stats });
}
