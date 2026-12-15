import { sql } from "@/lib/db";
import { ensureSeed } from "@/lib/seed";

const DEFAULT_ORGANIZERS = new Set([
  "alex@mlh.io",
  "brian@mlh.io",
  "dev@example.com",
]);

/** Seeded organizer emails + optional ORGANIZER_EMAILS env (comma-separated). */
export async function isOrganizerEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;

  const fromEnv = (process.env.ORGANIZER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (fromEnv.includes(normalized) || DEFAULT_ORGANIZERS.has(normalized)) {
    return true;
  }

  await ensureSeed();
  const rows = await sql<{ display_name: string }>(
    `select display_name from roster where lower(email) = $1`,
    [normalized],
  );
  const name = rows[0]?.display_name?.toLowerCase() ?? "";
  return name.includes("organizer");
}
