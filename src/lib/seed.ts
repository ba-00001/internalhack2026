import { sql } from "@/lib/db";

const EVENT_ID = "evt_seasonal_pilot";
const EVENT_SLUG = "seasonal-ohq-pilot";

const seedLock = globalThis as unknown as { __ohqSeed?: Promise<void> };

export async function ensureSeed(): Promise<void> {
  if (!seedLock.__ohqSeed) {
    seedLock.__ohqSeed = seedOnce().catch((error) => {
      seedLock.__ohqSeed = undefined;
      throw error;
    });
  }
  await seedLock.__ohqSeed;
}

async function seedOnce(): Promise<void> {
  const existing = await sql<{ id: string }>(
    "select id from events where id = $1",
    [EVENT_ID],
  );
  if (existing.length) return;

  const open = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const close = new Date("2026-12-16T15:00:00.000Z").toISOString();

  await sql(
    `insert into events (id, slug, name, format, submissions_open, submissions_close)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (id) do nothing`,
    [
      EVENT_ID,
      EVENT_SLUG,
      "Seasonal Hackathon Pilot (OHQ Challenges)",
      "seasonal",
      open,
      close,
    ],
  );

  const challenges = [
    {
      id: "ch_overall",
      slug: "overall",
      name: "Overall",
      prize: "Overall recognition",
      sponsor: "MLH",
      kind: "local",
      short: "Best project across the board for this seasonal pilot.",
      long: "Judged on usefulness for organizers and hackers, clarity of submit UX, and demo polish.",
    },
    {
      id: "ch_cloudflare",
      slug: "best-use-cloudflare",
      name: "Best Use of Cloudflare",
      prize: "Partner prize",
      sponsor: "Cloudflare",
      kind: "partner",
      short: "Deploy with Workers and use Workers AI meaningfully.",
      long: "Must show a live Worker URL and Workers AI in the product path.",
    },
    {
      id: "ch_gemini",
      slug: "best-decisions-model",
      name: "Best Decisions Model Usage",
      prize: "Event prize",
      sponsor: "Gemini / Jev",
      kind: "partner",
      short: "Use a decision/system-one model for real routing or gating.",
      long: "Gemini Decision 1 or Jev should gate submission validation and partner eligibility.",
    },
    {
      id: "ch_presage",
      slug: "best-use-presage",
      name: "Best Use of Presage",
      prize: "Fitbit Inspire & Presage perks",
      sponsor: "Presage",
      kind: "partner",
      short: "Human sensing for anti-bot / liveness on submit.",
      long: "Camera vitals prove a real human is submitting — not a bot farm.",
    },
    {
      id: "ch_solana",
      slug: "best-use-solana",
      name: "Best Use of Solana",
      prize: "Hardware wallets",
      sponsor: "Solana",
      kind: "partner",
      short: "Optional Sign-In With Solana for passwordless identity.",
      long: "Wallet signature binds the submitter without another password — cryptographic easy login.",
    },
    {
      id: "ch_mastra",
      slug: "best-use-mastra",
      name: "Best Use of Mastra",
      prize: "Retro computer speaker",
      sponsor: "Mastra",
      kind: "partner",
      short: "Agent workflow for coach assist and eligibility.",
      long: "Mastra-style multi-step eligibility pipeline (adapter in this pilot).",
    },
    {
      id: "ch_custom",
      slug: "organizer-track-clarity",
      name: "Organizer Track: Submission Clarity",
      prize: "Local prize",
      sponsor: null,
      kind: "local",
      short: "Custom seasonal track organizers can add beyond MLH partners.",
      long: "Demonstrates custom challenges that seasonal events need and Hack Days already support.",
    },
  ];

  for (const c of challenges) {
    await sql(
      `insert into challenges
       (id, event_id, slug, name, prize, sponsor, kind, short_description, long_description)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict (id) do nothing`,
      [
        c.id,
        EVENT_ID,
        c.slug,
        c.name,
        c.prize,
        c.sponsor,
        c.kind,
        c.short,
        c.long,
      ],
    );
  }

  const roster = [
    ["dev@example.com", "Dev Viewer", true, true],
    ["brian@mlh.io", "Brian", true, true],
    ["alex@mlh.io", "Alex Organizer", true, true],
    ["sam@student.edu", "Sam Hacker", true, false],
    ["bot@spam.test", "Suspicious Bot", false, false],
  ] as const;

  for (const [i, row] of roster.entries()) {
    await sql(
      `insert into roster (id, event_id, email, display_name, registered, checked_in)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (id) do nothing`,
      [`roster_${i}`, EVENT_ID, row[0], row[1], row[2], row[3]],
    );
  }
}

export { EVENT_ID, EVENT_SLUG };
