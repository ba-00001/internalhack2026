import { NextResponse } from "next/server";
import { z } from "zod";
import { requireIdentity } from "../../../../../../cursor/identity";
import { setSolanaAttestation } from "@/lib/attestations";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  buildSiwsMessage,
  consumeSiwsNonce,
  verifySiwsSignature,
} from "@/lib/solana-auth";

const schema = z.object({
  address: z.string().min(32),
  nonce: z.string().min(8),
  signature: z.string().min(64),
});

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind === "key") {
    return NextResponse.json({ error: "Person sign-in required" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid SIWS payload" }, { status: 400 });
  }

  const challenge = await consumeSiwsNonce(parsed.data.nonce);
  if (!challenge) {
    return NextResponse.json(
      { error: "Nonce missing, expired, or already used" },
      { status: 400 },
    );
  }

  const message = buildSiwsMessage(challenge, parsed.data.address);
  const ok = await verifySiwsSignature({
    address: parsed.data.address,
    message,
    signature: parsed.data.signature,
  });

  if (!ok) {
    return NextResponse.json(
      { error: "ed25519 signature verification failed" },
      { status: 401 },
    );
  }

  await setSolanaAttestation(
    identity.sub,
    parsed.data.address,
    "solana-siws-ed25519",
    `nonce=${parsed.data.nonce}`,
  );

  return NextResponse.json(
    {
      ok: true,
      auth_method: "solana-siws",
      wallet_address: parsed.data.address,
      message: "Solana identity attested for your signed-in account.",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
