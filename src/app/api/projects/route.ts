import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  getProjectChallengeIds,
  listProjects,
  upsertProject,
} from "@/lib/projects";

const upsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(120),
  short_description: z.string().min(1).max(200),
  description: z.string().min(1).max(8000),
  technologies: z.array(z.string()).default([]),
  github_url: z.string().url().optional().or(z.literal("")),
  demo_url: z.string().url().optional().or(z.literal("")),
  video_url: z.string().url().optional().or(z.literal("")),
  submitter_email: z.string().email(),
  submitter_name: z.string().min(1).max(120),
  team_members: z.array(z.string()).default([]),
  challenge_ids: z.array(z.string()).min(1),
  auth_method: z.string().optional(),
  wallet_address: z.string().nullable().optional(),
  human_verified: z.boolean().optional(),
  human_score: z.number().nullable().optional(),
  status: z.enum(["draft", "submitted"]).optional(),
});

export async function GET() {
  const projects = await listProjects();
  const withChallenges = await Promise.all(
    projects.map(async (p) => ({
      ...p,
      challenge_ids: await getProjectChallengeIds(p.id),
    })),
  );
  return NextResponse.json({ projects: withChallenges });
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const body = await request.json().catch(() => null);
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid project", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const project = await upsertProject({
    ...data,
    github_url: data.github_url || undefined,
    demo_url: data.demo_url || undefined,
    video_url: data.video_url || undefined,
    status: "draft",
  });

  return NextResponse.json({
    project,
    challenge_ids: await getProjectChallengeIds(project.id),
    message:
      "Saved as DRAFT. This is not a submission yet — click Submit Project when ready.",
  });
}
