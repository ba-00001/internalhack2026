import { SubmitWizard } from "@/components/submit-wizard";
import { listChallenges } from "@/lib/projects";

export default async function SubmitPage() {
  const challenges = await listChallenges();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl">Submit</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Draft saves are never silent submissions. Presage proves you are human. Solana is
          optional easy login. Decisions models gate roster + eligibility.
        </p>
      </div>
      <SubmitWizard challenges={challenges} />
    </div>
  );
}
