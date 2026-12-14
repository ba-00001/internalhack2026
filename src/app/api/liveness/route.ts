import { NextResponse } from "next/server";
import { z } from "zod";
import { requireIdentity } from "../../../../cursor/identity";
import { setLivenessAttestation } from "@/lib/attestations";
import { assertSameOriginMutation } from "@/lib/csrf";
import { evaluateLiveness, LIVENESS_PRESETS } from "@/lib/presage";

const schema = z.object({
  preset: z.enum(["human", "bot", "spoof"]).optional(),
  pulseRate: z.number().optional(),
  pulseStable: z.boolean().optional(),
  pulseConfidence: z.number().optional(),
  faceDetected: z.boolean().optional(),
  blinkingDetected: z.boolean().optional(),
  talkingDetected: z.boolean().optional(),
  sampleLabel: z.string().optional(),
});

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  return NextResponse.json(
    {
      presets: LIVENESS_PRESETS,
      note: "Presage human sensing — server stores attestation for your signed-in viewer only.",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}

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
    return NextResponse.json({ error: "Invalid liveness payload" }, { status: 400 });
  }

  const input = parsed.data.preset
    ? LIVENESS_PRESETS[parsed.data.preset]
    : parsed.data;

  const result = await evaluateLiveness(input);
  if (result.human) {
    await setLivenessAttestation(
      identity.sub,
      result.score,
      result.provider,
      result.reasons.join("; "),
    );
  }

  return NextResponse.json(
    {
      result,
      input,
      attested: result.human,
      message: result.human
        ? "Liveness attestation stored for your account (1 hour)."
        : "Not attested — try a stronger human sample.",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
