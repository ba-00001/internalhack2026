import Link from "next/link";
import { listChallenges } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function PrizesPage() {
  const prizes = await listChallenges();
  const groups = [
    { key: "event", title: "Event prizes" },
    { key: "partner", title: "Partner prizes" },
    { key: "theme", title: "Theme tracks" },
  ] as const;

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="mlh-label">Catalog</p>
        <h1 className="text-3xl font-extrabold text-[var(--mlh-navy)]">Prize tracks</h1>
        <p className="max-w-2xl text-[var(--mlh-dark-gray)]">
          Internal Hackathon 2026 event prizes and partner tracks PrizeFit can score.
          Pick the ones you care about, then run a fit — Decisions ranks likelihood, not vibes.
        </p>
        <Link
          href="/fit"
          className="mlh-cta inline-flex h-10 items-center rounded-lg px-4 text-sm font-bold"
        >
          Score my project
        </Link>
      </div>

      {groups.map((g) => {
        const items = prizes.filter((p) => p.kind === g.key);
        if (!items.length) return null;
        return (
          <section key={g.key} className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--mlh-navy)]">{g.title}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {items.map((p) => (
                <article
                  key={p.id}
                  className="rounded-xl border border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="mlh-label">{p.sponsor || "MLH"}</p>
                      <h3 className="text-lg font-bold text-[var(--mlh-navy)]">{p.name}</h3>
                    </div>
                    {p.prize ? (
                      <span className="rounded-md bg-[var(--mlh-washed-yellow)] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--mlh-near-black)]">
                        {p.prize}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-[var(--mlh-dark-gray)]">{p.short_description}</p>
                  <p className="mt-3 text-sm text-[var(--mlh-gray)]">{p.long_description}</p>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
