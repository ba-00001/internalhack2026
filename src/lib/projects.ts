import { getValidLiveness, getValidSolana } from "@/lib/attestations";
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

export async function listProjectsForOwner(ownerSub: string): Promise<ProjectRow[]> {
  await ensureSeed();
  return sql<ProjectRow>(
    "select * from projects where event_id = $1 and owner_sub = $2 order by updated_at desc",
    [EVENT_ID, ownerSub],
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
  ownerSub: string;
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
};

export async function upsertProject(input: UpsertProjectInput): Promise<ProjectRow> {
  await ensureSeed();
  const existing = input.id ? await getProject(input.id) : null;
  if (existing && existing.owner_sub !== input.ownerSub) {
    throw new Error("Forbidden: you do not own this project");
  }

  const id = existing?.id ?? newId("proj");
  const liveness = await getValidLiveness(input.ownerSub);
  const solana = await getValidSolana(input.ownerSub);
  const humanVerified = Boolean(liveness && liveness.score >= 0.55);
  const humanScore = liveness?.score ?? null;
  const wallet = solana?.wallet_address ?? null;
  const authMethod = wallet ? "solana-siws" : "cursor-identity";
  // Never demote a submitted project back to draft on save.
  const status = existing?.status === "submitted" ? "submitted" : "draft";

  if (existing) {
    await sql(
      `update projects set
        name=$2, short_description=$3, description=$4, technologies=$5,
        github_url=$6, demo_url=$7, video_url=$8, submitter_email=$9, submitter_name=$10,
        team_members=$11, auth_method=$12, wallet_address=$13, human_verified=$14,
        human_score=$15, status=$16, owner_sub=$17, updated_at=now()
       where id=$1 and owner_sub=$17`,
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
        authMethod,
        wallet,
        humanVerified,
        humanScore,
        status,
        input.ownerSub,
      ],
    );
  } else {
    await sql(
      `insert into projects (
        id, event_id, owner_sub, status, name, short_description, description, technologies,
        github_url, demo_url, video_url, submitter_email, submitter_name, team_members,
        auth_method, wallet_address, human_verified, human_score
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [
        id,
        EVENT_ID,
        input.ownerSub,
        "draft",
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
        authMethod,
        wallet,
        humanVerified,
        humanScore,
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

export async function submitProject(
  projectId: string,
  ownerSub: string,
): Promise<{
  project: ProjectRow;
  blocked?: string;
  decisions: Awaited<ReturnType<typeof runDecisions>>;
}> {
  const project = await getProject(projectId);
  if (!project) throw new Error("Project not found");
  if (project.owner_sub !== ownerSub) {
    throw new Error("Forbidden: you do not own this project");
  }

  const liveness = await getValidLiveness(ownerSub);
  const solana = await getValidSolana(ownerSub);
  const humanVerified = Boolean(liveness && liveness.score >= 0.55);
  const humanScore = liveness?.score ?? null;
  const wallet = solana?.wallet_address ?? null;

  await sql(
    `update projects set human_verified=$2, human_score=$3, wallet_address=$4,
      auth_method=$5, updated_at=now()
     where id=$1 and owner_sub=$6`,
    [
      projectId,
      humanVerified,
      humanScore,
      wallet,
      wallet ? "solana-siws" : "cursor-identity",
      ownerSub,
    ],
  );

  const fresh = (await getProject(projectId))!;
  const roster = await lookupRoster(fresh.submitter_email);
  const challenges = await listChallenges();
  const selected = await getProjectChallengeIds(projectId);
  const selectedMeta = challenges.filter((c) => selected.includes(c.id));

  const state = JSON.stringify(
    {
      project: {
        name: fresh.name,
        description: fresh.description,
        github_url: fresh.github_url,
        demo_url: fresh.demo_url,
        technologies: fresh.technologies,
        human_verified: fresh.human_verified,
        human_score: fresh.human_score,
        auth_method: fresh.auth_method,
        wallet_address: fresh.wallet_address,
      },
      roster: roster ?? {
        email: fresh.submitter_email,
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
  const humanDecision =
    typeof byKey.human_not_bot?.value === "number" ? byKey.human_not_bot.value : 0;
  const eligibility = String(byKey.eligibility?.value ?? "needs_fix");

  if (registeredScore < 0.5) {
    return {
      project: fresh,
      blocked:
        "Submission blocked: your signed-in email is not on the event roster. Local roster includes dev@example.com.",
      decisions,
    };
  }

  if (!fresh.human_verified || humanDecision < 0.5) {
    return {
      project: fresh,
      blocked:
        "Submission blocked: complete Presage human/liveness verification first (server attestation required).",
      decisions,
    };
  }

  if (eligibility === "reject") {
    return {
      project: fresh,
      blocked: "Submission rejected by Decisions model.",
      decisions,
    };
  }

  await sql(
    `update projects set status='submitted', submitted_at=now(), updated_at=now(),
      registration_score=$2 where id=$1 and owner_sub=$3`,
    [projectId, registeredScore, ownerSub],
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
      score = fresh.human_score ?? humanDecision;
      label = fresh.human_verified ? "likely_eligible" : "needs_evidence";
    } else if (ch?.slug.includes("solana")) {
      score = fresh.wallet_address ? 0.85 : 0.2;
      label = fresh.wallet_address ? "likely_eligible" : "needs_wallet";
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
