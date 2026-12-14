import { NextResponse } from "next/server";
import { z } from "zod";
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

export async function GET() {
  return NextResponse.json({
    presets: LIVENESS_PRESETS,
    note: "Presage human sensing — anti-bot liveness before seasonal OHQ submit.",
  });
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid liveness payload" }, { status: 400 });
  }

  const input = parsed.data.preset
    ? LIVENESS_PRESETS[parsed.data.preset]
    : parsed.data;

  const result = await evaluateLiveness(input);
  return NextResponse.json({ result, input });
}
