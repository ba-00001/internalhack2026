import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../cursor/identity";
import { isOrganizerEmail } from "@/lib/organizers";
import { getPilotEvent, listChallenges, organizerStats } from "@/lib/projects";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const event = await getPilotEvent();
  const challenges = await listChallenges();
  const organizer = identity.email
    ? await isOrganizerEmail(identity.email)
    : false;
  const stats = organizer ? await organizerStats() : null;

  return NextResponse.json(
    { event, challenges, stats, organizer },
    { headers: { "cache-control": "private, no-store" } },
  );
}
