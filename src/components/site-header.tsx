import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export function SiteHeader({ modeLabel }: { modeLabel: string }) {
  return (
    <header className="border-b border-[var(--mlh-light-gray)] bg-[var(--mlh-white)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex items-baseline gap-0.5 font-sans text-2xl font-extrabold tracking-tight">
            <span style={{ color: "var(--mlh-blue)" }}>M</span>
            <span style={{ color: "var(--mlh-red)" }}>L</span>
            <span style={{ color: "var(--mlh-yellow)" }}>H</span>
          </span>
          <span className="hidden h-6 w-px bg-[var(--mlh-light-gray)] sm:block" />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-[var(--mlh-navy)]">PrizeFit</span>
            <span className="mlh-label text-[10px]">Internal Hackathon 2026</span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium text-[var(--mlh-dark-gray)]">
          <Link className="rounded-md px-3 py-2 hover:bg-[var(--mlh-near-white)] hover:text-[var(--mlh-blue)]" href="/prizes">
            Prizes
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-[var(--mlh-near-white)] hover:text-[var(--mlh-blue)]" href="/fit">
            Run fit
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-[var(--mlh-near-white)] hover:text-[var(--mlh-blue)]" href="/coach">
            Coach desk
          </Link>
          <Badge
            variant="secondary"
            className="ml-1 border-0 bg-[var(--mlh-washed-blue)] font-mono text-[10px] uppercase tracking-wide text-[var(--mlh-blue)]"
          >
            {modeLabel}
          </Badge>
        </nav>
      </div>
    </header>
  );
}
