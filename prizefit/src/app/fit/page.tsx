import { FitWizard } from "@/components/fit-wizard";
import { listChallenges } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function FitPage() {
  const prizes = await listChallenges();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="mlh-label">Gemini Decision 1</p>
        <h1 className="text-3xl font-extrabold text-[var(--mlh-navy)]">Run a prize fit</h1>
        <p className="max-w-2xl text-[var(--mlh-dark-gray)]">
          Describe the project you are building. PrizeFit sends a minimal non-PII snapshot to
          Gemini Decision 1 (when configured) and returns ranked fit per prize track. Save a
          draft, then lock it for the coach desk.
        </p>
      </div>
      <FitWizard prizes={prizes} />
    </div>
  );
}
