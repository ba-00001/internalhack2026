import Link from "next/link";
import { getPilotEvent, listChallenges, organizerStats } from "@/lib/projects";
import { runtimeLabel } from "@/lib/runtime";

export default async function HomePage() {
  const event = await getPilotEvent();
  const challenges = await listChallenges();
  const stats = await organizerStats();

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-none border border-[var(--ohq-line)] bg-[var(--ohq-ink)] px-6 py-16 text-[var(--ohq-paper)] sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(45,212,191,0.35), transparent 40%), radial-gradient(circle at 80% 0%, rgba(251,191,36,0.2), transparent 35%), linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.04) 100%)",
          }}
        />
        <div className="relative max-w-3xl space-y-6">
          <p className="font-[family-name:var(--font-display)] text-5xl leading-none tracking-tight sm:text-6xl">
            Seasonal OHQ
          </p>
          <h1 className="max-w-2xl text-xl text-[var(--ohq-mist)] sm:text-2xl">
            Bring Hack Day Challenges to seasonal hackathons — unmistakable Submit vs
            Draft, roster checks, Presage anti-bot, and optional Solana login.
          </h1>
          <p className="max-w-xl text-sm text-[var(--ohq-mist)]">
            Built for the pain of Devpost drafts that feel submitted. Hybrid local + cloud
            runtime: {runtimeLabel()}.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/submit"
              className="inline-flex h-9 items-center rounded-lg bg-[var(--ohq-accent)] px-3 text-sm font-medium text-[var(--ohq-ink)] hover:bg-[var(--ohq-accent)]/90"
            >
              Submit a project
            </Link>
            <Link
              href="/challenges"
              className="inline-flex h-9 items-center rounded-lg border border-white/30 px-3 text-sm font-medium text-[var(--ohq-paper)] hover:bg-white/10"
            >
              Browse challenges
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-3">
        <ThemeBlock
          title="MyMLH & Core"
          body="Roster-aware validation against event registration/check-in. Public API bonus path with sample Core-shaped data."
        />
        <ThemeBlock
          title="Tools for MLHers"
          body="Organizer console separates drafts from real submissions and surfaces trust signals before judging."
        />
        <ThemeBlock
          title="Hackathon Resources"
          body="Hacker Challenges page with partner + custom tracks — the seasonal OHQ experience Hack Days already use."
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Pilot event</h2>
        <p className="text-muted-foreground">
          {event.name} · submissions close {new Date(event.submissions_close).toLocaleString("en-US", { timeZone: "America/New_York" })} EST ·{" "}
          {challenges.length} challenges · {stats.submitted} submitted / {stats.drafted} drafts
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.slice(0, 6).map((c) => (
            <div
              key={c.id}
              className="border border-[var(--ohq-line)] bg-white/60 px-4 py-4"
            >
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                {c.sponsor || c.kind}
              </div>
              <div className="font-medium">{c.name}</div>
              <p className="mt-1 text-sm text-muted-foreground">{c.short_description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ThemeBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="space-y-2 border-t-2 border-[var(--ohq-accent)] pt-4">
      <h3 className="font-[family-name:var(--font-display)] text-xl">{title}</h3>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
