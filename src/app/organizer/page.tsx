import { OrganizerConsole } from "@/components/organizer-console";

export default function OrganizerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl">Organizer</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Coach/organizer view: who actually submitted, who is still drafting, and trust
          signals from Presage + Solana.
        </p>
      </div>
      <OrganizerConsole />
    </div>
  );
}
