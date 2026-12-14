import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { runDecisions } from "@/lib/decisions";
import { hasCloudPartner } from "@/lib/runtime";
import { takeRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const limited = takeRateLimit(`decisions-smoke:${identity.sub}`, 8, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many Decisions smoke calls", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  const sample = JSON.stringify({
    registered: true,
    checked_in: true,
    human_verified: true,
    has_wallet: false,
    demo_host: "seasonal-ohq.workers.dev",
    tech_count: 3,
    challenge_slugs: ["overall", "best-decisions-model"],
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
      instructions: "Does the demo host look like Cloudflare Workers?",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      geminiKeyPresent: hasCloudPartner("gemini"),
      provider: answers[0]?.provider ?? "none",
      answers,
      privacyNote:
        "This smoke test may call Gemini or DigitalOcean with a minimal non-PII JSON snapshot when those keys are set.",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
