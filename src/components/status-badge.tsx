import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "draft" | "submitted" }) {
  if (status === "submitted") {
    return (
      <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
        SUBMITTED
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="border-amber-500 text-amber-700">
      DRAFT — not submitted
    </Badge>
  );
}
