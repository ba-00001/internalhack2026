import { sql } from "@/lib/db";
import { runDecisions } from "@/lib/decisions";
import { EVENT_ID, ensureSeed } from "@/lib/seed";
import type { Challenge, EventRow, ProjectRow } from "@/lib/types";

export async function getPilotEvent(): Promise<EventRow> {
  await ensureSeed();
  const rows = await sql<EventRow>("select * from events where id = $1", [
    EVENT_ID,
  ]);
  return rows[0]!;
}

export async function listChallenges(): Promise<Challenge[]> {
  await ensureSeed();
  return sql<Challenge>(
    "select * from challenges where event_id = $1 order by kind desc, name asc",
    [EVENT_ID],
  );
}

export async function listProjects(): Promise<ProjectRow[]> {
  await ensureSeed();
  return sql<ProjectRow>(
    "select * from projects where event_id = $1 order by updated_at desc",
    [EVENT_ID],
  );
}

export async function getProject(id: string): Promise<ProjectRow | null> {
  await ensureSeed();
  const rows = await sql<ProjectRow>("select * from projects where id = $1", [
    id,
  ]);
  return rows[0] ?? null;
}

export async function getProjectChallengeIds(projectId: string): Promise<string[]> {
  const rows = await sql<{ challenge_id: string }>(
    "select challenge_id from project_challenges where project_id = $1",
    [projectId],
  );
  return rows.map((r) => r.challenge_id);
}

export async function lookupRoster(email: string) {
  await ensureSeed();
  const rows = await sql<{
    email: string;
    display_name: string;
    registered: boolean;
    checked_in: boolean;
  }>(
    "select email, display_name, registered, checked_in from roster where event_id = $1 and lower(email) = lower($2)",
    [EVENT_ID, email],
  );
  return rows[0] ?? null;
}

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

export type UpsertProjectInput = {
  id?: string;
  name: string;
  short_description: string;
  description: string;
  technologies: string[];
  github_url?: string;
  demo_url?: string;
  video_url?: string;
  submitter_email: string;
  submitter_name: string;
  team_members: string[];
  challenge_ids: string[];
  auth_method?: string;
  wallet_address?: string | null;
  human_verified?: boolean;
  human_score?: number | null;
  status?: "draft" | "submitted";
};

export async function upsertProject(input: UpsertProjectInput): Promise<ProjectRow> {
  await ensureSeed();
  const id = input.id ?? newId("proj");
  const existing = input.id ? await getProject(input.id) : null;
  const status = input.status ?? existing?.status ?? "draft";

  if (existing) {
    await sql(
      `update projects set
        name=$2, short_description=$3, description=$4, technologies=$5,
        github_url=$6, demo_url=$7, video_url=$8, submitter_email=$9, submitter_name=$10,
        team_members=$11, auth_method=$12, wallet_address=$13, human_verified=$14,
        human_score=$15, status=$16, updated_at=now()
       where id=$1`,
      [
        id,
        input.name,
        input.short_description,
        input.description,
        input.technologies,
        input.github_url ?? null,
        input.demo_url ?? null,
        input.video_url ?? null,
        input.submitter_email,
        input.submitter_name,
        input.team_members,
        input.auth_method ?? existing.auth_method,
        input.wallet_address ?? existing.wallet_address,
        input.human_verified ?? existing.human_verified,
        input.human_score ?? existing.human_score,
        status,
      ],
    );
  } else {
    await sql(
      `insert into projects (
        id, event_id, status, name, short_description, description, technologies,
        github_url, demo_url, video_url, submitter_email, submitter_name, team_members,
        auth_method, wallet_address, human_verified, human_score
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [
        id,
        EVENT_ID,
        status,
        input.name,
        input.short_description,
        input.description,
        input.technologies,
        input.github_url ?? null,
        input.demo_url ?? null,
        input.video_url ?? null,
        input.submitter_email,
        input.submitter_name,
        input.team_members,
        input.auth_method ?? "demo",
        input.wallet_address ?? null,
        input.human_verified ?? false,
        input.human_score ?? null,
      ],
    );
  }

  await sql("delete from project_challenges where project_id = $1", [id]);
  for (const challengeId of input.challenge_ids) {
    await sql(
      "insert into project_challenges (project_id, challenge_id) values ($1,$2)",
      [id, challengeId],
    );
  }

  await sql(
    `insert into submission_events (id, event_id, project_id, kind, detail)
     values ($1,$2,$3,$4,$5)`,
    [
      newId("sev"),
      EVENT_ID,
      id,
      existing ? "project_updated" : "project_created",
      status,
    ],
  );

  return (await getProject(id))!;
}

export async function submitProject(projectId: string): Promise<{
  project: ProjectRow;
  blocked?: string;
  decisions: Awaited<ReturnType<typeof runDecisions>>;
}> {
  const project = await getProject(projectId);
  if (!project) throw new Error("Project not found");

  const roster = await lookupRoster(project.submitter_email);
  const challenges = await listChallenges();
  const selected = await getProjectChallengeIds(projectId);
  const selectedMeta = challenges.filter((c) => selected.includes(c.id));

  const state = JSON.stringify(
    {
      project: {
        name: project.name,
        description: project.description,
        github_url: project.github_url,
        demo_url: project.demo_url,
        technologies: project.technologies,
        human_verified: project.human_verified,
        human_score: project.human_score,
        auth_method: project.auth_method,
        wallet_address: project.wallet_address,
      },
      roster: roster ?? {
        email: project.submitter_email,
        registered: false,
        checked_in: false,
      },
      challenges: selectedMeta.map((c) => ({
        slug: c.slug,
        sponsor: c.sponsor,
        name: c.name,
      })),
    },
    null,
    2,
  );

  const decisions = await runDecisions(state, {
    registered: {
      type: "noul",
      instructions:
        "Is the submitter registered for this seasonal hackathon according to the roster?",
    },
    checked_in: {
      type: "noul",
      instructions: "Has the submitter checked in for the event?",
    },
    human_not_bot: {
      type: "noul",
      instructions:
        "Is there evidence this submitter is a real human (Presage vitals / human_verified), not a bot?",
    },
    cloudflare_fit: {
      type: "noul",
      instructions:
        "If Cloudflare is selected, does the project appear to use Cloudflare Workers or a workers.dev demo URL?",
    },
    eligibility: {
      type: "choice",
      instructions: "Overall submission readiness for organizer review.",
      criteria: {
        eligible: "Ready to accept as a submitted project",
        needs_fix: "Missing registration, human check, or required fields",
        reject: "Clear spam or non-participant",
      },
    },
  });

  const byKey = Object.fromEntries(decisions.map((d) => [d.key, d]));
  const registeredScore =
    typeof byKey.registered?.value === "number" ? byKey.registered.value : 0;
  const humanScore =
    typeof byKey.human_not_bot?.value === "number" ? byKey.human_not_bot.value : 0;
  const eligibility = String(byKey.eligibility?.value ?? "needs_fix");

  if (registeredScore < 0.5) {
    return {
      project,
      blocked:
        "Submission blocked: submitter is not on the event roster (sample: try brian@mlh.io).",
      decisions,
    };
  }

  if (!project.human_verified && humanScore < 0.5) {
    return {
      project,
      blocked:
        "Submission blocked: complete Presage human/liveness verification to stop bot spam.",
      decisions,
    };
  }

  if (eligibility === "reject") {
    return {
      project,
      blocked: "Submission rejected by Decisions model.",
      decisions,
    };
  }

  await sql(
    `update projects set status='submitted', submitted_at=now(), updated_at=now(),
      registration_score=$2 where id=$1`,
    [projectId, registeredScore],
  );

  for (const challengeId of selected) {
    const ch = challenges.find((c) => c.id === challengeId);
    let score = 0.5;
    let label = "review";
    if (ch?.slug.includes("cloudflare")) {
      const v = byKey.cloudflare_fit?.value;
      score = typeof v === "number" ? v : 0.3;
      label = score >= 0.6 ? "likely_eligible" : "needs_evidence";
    } else if (ch?.slug.includes("presage")) {
      score = project.human_score ?? humanScore;
      label = project.human_verified ? "likely_eligible" : "needs_evidence";
    } else if (ch?.slug.includes("solana")) {
      score = project.wallet_address ? 0.85 : 0.2;
      label = project.wallet_address ? "likely_eligible" : "needs_wallet";
    } else if (ch?.slug.includes("decisions")) {
      score = 0.9;
      label = "uses_decisions_pipeline";
    }
    await sql(
      `update project_challenges set eligibility_score=$3, eligibility_label=$4
       where project_id=$1 and challenge_id=$2`,
      [projectId, challengeId, score, label],
    );
  }

  await sql(
    `insert into submission_events (id, event_id, project_id, kind, detail)
     values ($1,$2,$3,'project_submitted',$4)`,
    [
      newId("sev"),
      EVENT_ID,
      projectId,
      `eligibility=${eligibility}; registered=${registeredScore}`,
    ],
  );

  return { project: (await getProject(projectId))!, decisions };
}

export async function organizerStats() {
  await ensureSeed();
  const projects = await listProjects();
  const drafted = projects.filter((p) => p.status === "draft").length;
  const submitted = projects.filter((p) => p.status === "submitted").length;
  const flagged = projects.filter(
    (p) => p.status === "submitted" && !p.human_verified,
  ).length;
  const events = await sql<{ kind: string; c: number }>(
    `select kind, count(*)::int as c from submission_events where event_id=$1 group by kind`,
    [EVENT_ID],
  );
  return { drafted, submitted, flagged, total: projects.length, events };
}
