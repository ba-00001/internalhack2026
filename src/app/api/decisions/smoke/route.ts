import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { runDecisions } from "@/lib/decisions";
import { hasCloudPartner } from "@/lib/runtime";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const sample = JSON.stringify({
    viewer: identity.email,
    project: {
      name: "Seasonal OHQ",
      demo_url: "https://seasonal-ohq.workers.dev",
      human_verified: true,
      registered: true,
      checked_in: true,
    },
  });

  const answers = await runDecisions(sample, {
    registered: {
      type: "noul",
      instructions: "Is the submitter registered for the event?",
    },
    human_not_bot: {
      type: "noul",
      instructions: "Is there evidence the submitter is a real human?",
    },
    cloudflare_fit: {
      type: "noul",
      instructions: "Does the demo URL look like Cloudflare Workers?",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      geminiKeyPresent: hasCloudPartner("gemini"),
      provider: answers[0]?.provider ?? "none",
      answers,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
