import { sql } from "@/lib/db";

const EVENT_ID = "evt_prizefit_2026";
const EVENT_SLUG = "mlh-internal-hackathon-2026";

const seedLock = globalThis as unknown as { __prizefitSeed?: Promise<void> };

export async function ensureSeed(): Promise<void> {
  if (!seedLock.__prizefitSeed) {
    seedLock.__prizefitSeed = seedOnce().catch((error) => {
      seedLock.__prizefitSeed = undefined;
      throw error;
    });
  }
  await seedLock.__prizefitSeed;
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
      "MLH Internal Hackathon 2026",
      "internal",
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
      kind: "event",
      short: "Best project across usefulness, polish, and demo clarity.",
      long: "Judged on impact for MLHers, clarity of UX, and how well the demo proves the idea.",
    },
    {
      id: "ch_decisions",
      slug: "best-decisions-model",
      name: "Best Decisions Model Usage",
      prize: "Event prize",
      sponsor: "Gemini Decision 1 / Jev",
      kind: "event",
      short: "Use a decision model for real routing, ranking, or gating — not a chat toy.",
      long: "Gemini Decision 1 or DigitalOcean Jev should drive a product decision users feel.",
    },
    {
      id: "ch_partner",
      slug: "best-use-mlh-partner",
      name: "Best Use of MLH Partner",
      prize: "Event prize",
      sponsor: "MLH Partners",
      kind: "event",
      short: "Deepest meaningful use of an official MLH hackathon partner.",
      long: "Pick one partner and make it load-bearing — not a sticker on the README.",
    },
    {
      id: "ch_crowd",
      slug: "crowd-favorite",
      name: "Crowd Favorite",
      prize: "Event prize",
      sponsor: "MLH Community",
      kind: "event",
      short: "The project peers want to steal for their next shift.",
      long: "Clear story, memorable demo, and something coaches or organizers would actually open Monday.",
    },
    {
      id: "ch_devrelay",
      slug: "best-devrelay",
      name: "Best DevRelay",
      prize: "Event prize",
      sponsor: "DevRelay",
      kind: "event",
      short: "Best use of DevRelay for submission, packaging, or handoff.",
      long: "Show DevRelay as part of how the work ships, not just a checkbox at the end.",
    },
    {
      id: "ch_cloudflare",
      slug: "best-use-cloudflare",
      name: "Best Use of Cloudflare",
      prize: "Partner prize",
      sponsor: "Cloudflare",
      kind: "partner",
      short: "Workers / Pages / Workers AI in the critical path with a live URL.",
      long: "Demo on a Worker or Pages URL and use at least one Cloudflare capability beyond static hosting.",
    },
    {
      id: "ch_presage",
      slug: "best-use-presage",
      name: "Best Use of Presage",
      prize: "Fitbit Inspire & Presage perks",
      sponsor: "Presage",
      kind: "partner",
      short: "Human sensing / liveness that protects a real workflow.",
      long: "SmartSpectra vitals should gate something that matters — bots should fail closed.",
    },
    {
      id: "ch_solana",
      slug: "best-use-solana",
      name: "Best Use of Solana",
      prize: "Hardware wallets",
      sponsor: "Solana",
      kind: "partner",
      short: "Sign-In With Solana or on-chain identity as easy login security.",
      long: "Wallet signature binds the user without another password — verify ed25519 server-side.",
    },
    {
      id: "ch_mymlh",
      slug: "best-use-mymlh",
      name: "Best Use of MyMLH & Core",
      prize: "Theme track",
      sponsor: "MyMLH",
      kind: "theme",
      short: "Login, roster, or Core-shaped data that organizers already trust.",
      long: "Public-API-first path preferred; sample Core-shaped roster when keys are unavailable.",
    },
    {
      id: "ch_tools",
      slug: "tools-for-mlhers",
      name: "Tools for MLHers",
      prize: "Theme track",
      sponsor: "MLH Staff",
      kind: "theme",
      short: "Internal workflow tool coaches or organizers would keep after the hack.",
      long: "Cut friction in coaching, judging, partner redemptions, or event ops.",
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
