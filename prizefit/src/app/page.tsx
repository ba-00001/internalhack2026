import Link from "next/link";
import { listChallenges } from "@/lib/projects";
import { runtimeLabel } from "@/lib/runtime";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const prizes = await listChallenges();
  const partnerCount = prizes.filter((p) => p.kind === "partner").length;
  const eventCount = prizes.filter((p) => p.kind === "event").length;

  return (
    <div className="-mt-8 space-y-0">
      <section className="mlh-hero relative left-1/2 w-[100vw] max-w-none -translate-x-1/2 overflow-x-clip px-4 pb-16 pt-12 text-[var(--mlh-white)] sm:px-6">
        <div className="mx-auto max-w-6xl space-y-5">
          <p className="mlh-label text-[var(--mlh-silver)]">Hackathon resource</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">PrizeFit</h1>
            <span className="rounded-full bg-[var(--mlh-live)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-white">
              Live now
            </span>
          </div>
          <p className="max-w-2xl text-lg text-[var(--mlh-silver)]">
            Stop guessing which partner prize to chase. Paste your project brief — Gemini
            Decision 1 ranks fit against Internal Hackathon tracks so coaches and builders
            pick the right shot.
          </p>
          <div className="flex flex-wrap gap-6 font-mono text-xs uppercase tracking-wide text-[var(--mlh-silver)]">
            <span>Dec 13 – 16</span>
            <span>Everywhere, Worldwide</span>
            <span>Digital</span>
            <span>{runtimeLabel()}</span>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/fit"
              className="mlh-cta inline-flex h-11 items-center rounded-lg px-5 text-sm font-bold"
            >
              Run a prize fit
            </Link>
            <Link
              href="/prizes"
              className="inline-flex h-11 items-center rounded-lg border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Browse prize tracks
            </Link>
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-6 grid gap-4 md:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-xl border border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[var(--mlh-navy)]">Why this exists</h2>
          <p className="mt-3 text-[var(--mlh-dark-gray)]">
            Seasonal OHQ Challenges already cover draft-vs-submit for Hack Days. PrizeFit is
            a different tool: a Decisions-powered advisor for{" "}
            <strong className="font-semibold text-[var(--mlh-navy)]">
              which prizes your build actually fits
            </strong>{" "}
            before you burn the weekend on the wrong track.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <ThemeBlock
              title="MyMLH & Core"
              body="Signed-in identity + roster-shaped checks when you lock a report for coaches."
            />
            <ThemeBlock
              title="Tools for MLHers"
              body="Coach desk reviews locked fit reports with trust signals (Presage / Solana)."
            />
            <ThemeBlock
              title="Hackathon Resources"
              body="Public prize catalog + Gemini Decision 1 ranking hackers can run mid-build."
            />
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] p-5 shadow-sm">
            <p className="mlh-label flex items-center gap-2 text-[var(--mlh-blue)]">
              <span className="inline-block size-2 rounded-full bg-[var(--mlh-blue)]" />
              Submissions close
            </p>
            <p className="mt-2 text-xl font-bold text-[var(--mlh-navy)]">
              Dec 16, 10:00 AM EST
            </p>
            <Link
              href="/fit"
              className="mlh-cta mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-bold"
            >
              Run a prize fit
            </Link>
          </div>
          <div className="rounded-xl border border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] p-5 shadow-sm">
            <h3 className="font-bold text-[var(--mlh-navy)]">Details</h3>
            <dl className="mt-3 space-y-2 font-mono text-xs uppercase tracking-wide">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--mlh-gray)]">Event prizes</dt>
                <dd className="font-semibold text-[var(--mlh-navy)]">{eventCount}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--mlh-gray)]">Partner tracks</dt>
                <dd className="font-semibold text-[var(--mlh-navy)]">{partnerCount}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--mlh-gray)]">Model</dt>
                <dd className="font-semibold text-[var(--mlh-navy)]">Decision 1</dd>
              </div>
            </dl>
          </div>
        </aside>
      </section>

      <section className="mt-12 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-[var(--mlh-navy)]">Prize tracks in catalog</h2>
          <Link href="/prizes" className="text-sm font-semibold text-[var(--mlh-blue)] hover:underline">
            View all
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {prizes.slice(0, 6).map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] px-4 py-4"
            >
              <div className="mlh-label">{p.sponsor || p.kind}</div>
              <div className="mt-1 font-semibold text-[var(--mlh-navy)]">{p.name}</div>
              <p className="mt-1 text-sm text-[var(--mlh-dark-gray)]">{p.short_description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ThemeBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="space-y-2 border-t-2 border-[var(--mlh-yellow)] pt-3">
      <h3 className="font-bold text-[var(--mlh-navy)]">{title}</h3>
      <p className="text-sm text-[var(--mlh-dark-gray)]">{body}</p>
    </div>
  );
}
