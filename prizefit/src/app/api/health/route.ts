import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../cursor/identity";
import { getRuntimeMode, runtimeLabel } from "@/lib/runtime";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  return NextResponse.json(
    {
      ok: true,
      mode: getRuntimeMode(),
      label: runtimeLabel(),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
