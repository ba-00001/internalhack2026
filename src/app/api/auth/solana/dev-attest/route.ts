import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../../../cursor/identity";
import { setSolanaAttestation } from "@/lib/attestations";
import { assertSameOriginMutation } from "@/lib/csrf";

/**
 * Local-only helper: when Cursor identity is simulated (dev server),
 * issue a Solana attestation without claiming cryptographic proof.
 * Disabled whenever CURSOR_APP_ID is set (published / cloud).
 */
export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  if (process.env.CURSOR_APP_ID?.trim()) {
    return NextResponse.json(
      { error: "Dev Solana attest is disabled on published apps" },
      { status: 403 },
    );
  }

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!identity.simulated) {
    return NextResponse.json(
      { error: "Dev attest only works for the local simulated viewer" },
      { status: 403 },
    );
  }

  const address = "DevSo1anaOHQ11111111111111111111111111111";
  await setSolanaAttestation(
    identity.sub,
    address,
    "solana-dev-simulated",
    "local simulated viewer only",
  );

  return NextResponse.json(
    {
      ok: true,
      auth_method: "solana-dev-simulated",
      wallet_address: address,
      message: "Local simulated Solana attest stored (not used in production).",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
