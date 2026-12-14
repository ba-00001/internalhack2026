import { CoachDesk } from "@/components/coach-desk";

export default function CoachPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="mlh-label">Tools for MLHers</p>
        <h1 className="text-3xl font-extrabold text-[var(--mlh-navy)]">Coach desk</h1>
        <p className="max-w-2xl text-[var(--mlh-dark-gray)]">
          Review locked PrizeFit reports. Organizer accounts see the full queue; everyone else
          only sees their own reports. Trust signals (Presage / Solana) stay server-attested.
        </p>
      </div>
      <CoachDesk />
    </div>
  );
}
