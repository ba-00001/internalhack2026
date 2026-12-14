import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "draft" | "submitted" }) {
  if (status === "submitted") {
    return (
      <Badge className="bg-[var(--mlh-live)] text-white hover:bg-[var(--mlh-live)]">
        LOCKED FIT
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="border-[var(--mlh-yellow)] text-amber-800">
      DRAFT REPORT
    </Badge>
  );
}
