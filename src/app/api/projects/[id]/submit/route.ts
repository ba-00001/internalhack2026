import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { getProjectChallengeIds, submitProject } from "@/lib/projects";
import { takeRateLimit } from "@/lib/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind === "key") {
    return NextResponse.json({ error: "Person sign-in required" }, { status: 403 });
  }

  const limited = takeRateLimit(`submit:${identity.sub}`, 10, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many fit attempts", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  const { id } = await ctx.params;
  try {
    const result = await submitProject(id, identity.sub);
    if (result.blocked) {
      return NextResponse.json(
        {
          ok: false,
          blocked: result.blocked,
          decisions: result.decisions,
          challenge_fits: result.challengeFits ?? [],
          project: result.project,
          status: result.project.status,
          message:
            "Still a DRAFT REPORT. Fix the blockers, then run fit again. This is not locked yet.",
          privacyNote:
            "Running a fit may send a minimal non-PII eligibility snapshot to Gemini Decision 1 or DigitalOcean Jev when those keys are configured.",
        },
        { status: 409, headers: { "cache-control": "private, no-store" } },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        project: result.project,
        challenge_ids: await getProjectChallengeIds(id),
        challenge_fits: result.challengeFits ?? [],
        decisions: result.decisions,
        message:
          "LOCKED FIT. Ranked prize scores are ready for the coach desk — this is not a draft.",
        privacyNote:
          "A minimal non-PII eligibility snapshot may be sent to Gemini Decision 1 or DigitalOcean Jev when those keys are configured.",
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Fit failed";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
