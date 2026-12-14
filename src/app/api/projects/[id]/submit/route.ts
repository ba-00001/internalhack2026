import { NextResponse } from "next/server";
import { assertSameOriginMutation } from "@/lib/csrf";
import { getProjectChallengeIds, submitProject } from "@/lib/projects";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const { id } = await ctx.params;
  try {
    const result = await submitProject(id);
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
        { status: 409 },
      );
    }

    return NextResponse.json({
      ok: true,
      project: result.project,
      challenge_ids: await getProjectChallengeIds(id),
      decisions: result.decisions,
      message:
        "SUBMITTED. Your project is confirmed for this seasonal event — not a draft.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Submit failed" },
      { status: 400 },
    );
  }
}
