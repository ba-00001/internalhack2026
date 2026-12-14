import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { getProjectChallengeIds, submitProject } from "@/lib/projects";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind === "key") {
    return NextResponse.json({ error: "Person sign-in required" }, { status: 403 });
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
          project: result.project,
          status: result.project.status,
          message:
            "Still a DRAFT. Fix the blockers, then submit again. You have NOT submitted yet.",
        },
        { status: 409, headers: { "cache-control": "private, no-store" } },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        project: result.project,
        challenge_ids: await getProjectChallengeIds(id),
        decisions: result.decisions,
        message:
          "SUBMITTED. Your project is confirmed for this seasonal event — not a draft.",
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Submit failed";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
