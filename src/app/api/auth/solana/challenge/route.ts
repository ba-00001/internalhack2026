import { NextResponse } from "next/server";
import { assertSameOriginMutation } from "@/lib/csrf";
import { createSiwsChallenge } from "@/lib/solana-auth";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "localhost";
  const challenge = await createSiwsChallenge(host.split(":")[0] || "localhost");
  return NextResponse.json({
    challenge,
    hint: "Sign with a Solana wallet, or use demo verify for local hybrid testing.",
  });
}
