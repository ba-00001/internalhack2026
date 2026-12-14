import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  buildDemoSignature,
  consumeSiwsNonce,
  verifyDemoSiws,
} from "@/lib/solana-auth";

const schema = z.object({
  address: z.string().min(32),
  nonce: z.string().min(8),
  signature: z.string().optional(),
  demo: z.boolean().optional(),
});

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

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

  const signature =
    parsed.data.signature ||
    (parsed.data.demo
      ? buildDemoSignature(parsed.data.address, parsed.data.nonce)
      : "");

  const ok = verifyDemoSiws({
    address: parsed.data.address,
    signature,
    nonce: parsed.data.nonce,
  });

  if (!ok) {
    return NextResponse.json({ error: "Signature verification failed" }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    auth_method: "solana-siws",
    wallet_address: parsed.data.address,
    challenge,
    message: "Solana identity bound. Easy login without another password.",
  });
}
