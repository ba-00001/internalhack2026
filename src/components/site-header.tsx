import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export function SiteHeader({ modeLabel }: { modeLabel: string }) {
  return (
    <header className="border-b border-border/80 bg-[var(--ohq-ink)] text-[var(--ohq-paper)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="group flex flex-col gap-0.5">
          <span className="font-[family-name:var(--font-display)] text-2xl tracking-tight sm:text-3xl">
            Seasonal OHQ
          </span>
          <span className="text-xs text-[var(--ohq-mist)] group-hover:text-[var(--ohq-accent)]">
            Hack Day Challenges for seasonal hackathons
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          <Link className="rounded-md px-3 py-2 hover:bg-white/10" href="/challenges">
            Challenges
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-white/10" href="/submit">
            Submit
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-white/10" href="/organizer">
            Organizer
          </Link>
          <Badge
            variant="secondary"
            className="ml-1 border-0 bg-[var(--ohq-accent)] text-[var(--ohq-ink)]"
          >
            {modeLabel}
          </Badge>
        </nav>
      </div>
    </header>
  );
}
