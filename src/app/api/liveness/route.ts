import { NextResponse } from "next/server";
import { z } from "zod";
import { requireIdentity } from "../../../../cursor/identity";
import { setLivenessAttestation } from "@/lib/attestations";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  evaluateLiveness,
  humanGateRequired,
  isPublishedRuntime,
  LIVENESS_PRESETS,
} from "@/lib/presage";
import { takeRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  preset: z.enum(["human", "bot", "spoof"]).optional(),
  pulseRate: z.number().optional(),
  pulseStable: z.boolean().optional(),
  pulseConfidence: z.number().optional(),
  faceDetected: z.boolean().optional(),
  blinkingDetected: z.boolean().optional(),
  talkingDetected: z.boolean().optional(),
  sampleLabel: z.string().optional(),
  presageSessionId: z.string().min(8).optional(),
});

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const allowLocalSim = Boolean(identity.simulated) && !isPublishedRuntime();
  return NextResponse.json(
    {
      localSimAllowed: allowLocalSim,
      humanGateRequired: humanGateRequired(),
      presets: allowLocalSim ? LIVENESS_PRESETS : undefined,
      note: allowLocalSim
        ? "Local simulated Presage presets enabled for the dev viewer only."
        : "Cloud requires a Presage SmartSpectra session id; client vitals are ignored.",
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

  const limited = takeRateLimit(`liveness:${identity.sub}`, 20, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many liveness attempts", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid liveness payload" }, { status: 400 });
  }

  const allowLocalSim = Boolean(identity.simulated) && !isPublishedRuntime();
  if (!allowLocalSim && parsed.data.preset) {
    return NextResponse.json(
      {
        error:
          "Presets are disabled outside local simulation. Provide a Presage session id.",
      },
      { status: 400 },
    );
  }

  const input = allowLocalSim && parsed.data.preset
    ? LIVENESS_PRESETS[parsed.data.preset]
    : parsed.data;

  const result = await evaluateLiveness(input, { allowLocalSim });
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
      attested: result.human,
      message: result.human
        ? "Liveness attestation stored for your account (1 hour)."
        : "Not attested — cloud requires Presage server verification.",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
