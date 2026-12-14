import { NextResponse } from "next/server";
import { z } from "zod";
import { requireIdentity } from "../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { isOrganizerEmail } from "@/lib/organizers";
import {
  getProjectChallengeIds,
  listProjects,
  listProjectsForOwner,
  upsertProject,
} from "@/lib/projects";
import { takeRateLimit } from "@/lib/rate-limit";

const upsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(120),
  short_description: z.string().min(1).max(200),
  description: z.string().min(1).max(8000),
  technologies: z.array(z.string()).default([]),
  github_url: z.string().url().optional().or(z.literal("")),
  demo_url: z.string().url().optional().or(z.literal("")),
  video_url: z.string().url().optional().or(z.literal("")),
  team_members: z.array(z.string()).default([]),
  challenge_ids: z.array(z.string()).min(1),
});

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const organizer = identity.email
    ? await isOrganizerEmail(identity.email)
    : false;
  const projects = organizer
    ? await listProjects()
    : await listProjectsForOwner(identity.sub);

  const withChallenges = await Promise.all(
    projects.map(async (p) => ({
      ...p,
      challenge_ids: await getProjectChallengeIds(p.id),
      mine: p.owner_sub === identity.sub,
    })),
  );

  return NextResponse.json(
    {
      projects: withChallenges,
      organizer,
      viewer: { email: identity.email, name: identity.name },
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind === "key") {
    return NextResponse.json({ error: "Person sign-in required" }, { status: 403 });
  }
  if (!identity.email) {
    return NextResponse.json(
      { error: "Signed-in email required for roster validation" },
      { status: 400 },
    );
  }

  const limited = takeRateLimit(`project-write:${identity.sub}`, 40, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many saves", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid project", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = parsed.data;
    const project = await upsertProject({
      id: data.id,
      ownerSub: identity.sub,
      name: data.name,
      short_description: data.short_description,
      description: data.description,
      technologies: data.technologies,
      github_url: data.github_url || undefined,
      demo_url: data.demo_url || undefined,
      video_url: data.video_url || undefined,
      submitter_email: identity.email,
      submitter_name: identity.name || identity.email,
      team_members: data.team_members.length
        ? data.team_members
        : [identity.name || identity.email],
      challenge_ids: data.challenge_ids,
    });

    return NextResponse.json(
      {
        project,
        challenge_ids: await getProjectChallengeIds(project.id),
        message:
          project.status === "submitted"
            ? "Updated submitted project (status stays SUBMITTED)."
            : "Saved as DRAFT. This is not a submission yet — click Submit Project when ready.",
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Save failed";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
