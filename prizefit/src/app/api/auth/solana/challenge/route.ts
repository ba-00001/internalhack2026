import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { createSiwsChallenge } from "@/lib/solana-auth";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "localhost";
  const proto = request.headers.get("x-forwarded-proto") || "http";
  const domain = host.split(":")[0] || "localhost";
  const uri = `${proto}://${host}`;
  const challenge = await createSiwsChallenge(domain, uri);
  return NextResponse.json(
    {
      challenge,
      messageTextHint:
        "Sign the SIWS message with your wallet; send address + base58 signature to /api/auth/solana/verify.",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
