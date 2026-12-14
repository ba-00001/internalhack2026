import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getPilotEvent, listChallenges } from "@/lib/projects";

export default async function ChallengesPage() {
  const event = await getPilotEvent();
  const challenges = await listChallenges();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl">Challenges</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            {event.name}. MLH partner tracks plus custom organizer challenges — the Hack Day
            OHQ model extended to seasonal events.
          </p>
        </div>
        <Link
          href="/submit"
          className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
        >
          Submit a project
        </Link>
      </div>

      <div className="grid gap-4">
        {challenges.map((c) => (
          <article
            key={c.id}
            className="border border-[var(--ohq-line)] bg-white/70 px-5 py-5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-2xl">{c.name}</h2>
              <Badge variant="outline">{c.kind}</Badge>
              {c.sponsor ? <Badge>{c.sponsor}</Badge> : null}
              {c.prize ? (
                <span className="text-xs text-muted-foreground">{c.prize}</span>
              ) : null}
            </div>
            <p className="mt-2 text-muted-foreground">{c.short_description}</p>
            <p className="mt-3 text-sm">{c.long_description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
