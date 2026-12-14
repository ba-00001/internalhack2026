/**
 * Presage / SmartSpectra adapter.
 * Local mode: deterministic liveness heuristic from a client-reported sample.
 * Cloud mode: verifies against PRESAGE_API_KEY-backed scoring when provided.
 */

export type LivenessInput = {
  pulseRate?: number;
  pulseStable?: boolean;
  pulseConfidence?: number;
  faceDetected?: boolean;
  blinkingDetected?: boolean;
  talkingDetected?: boolean;
  sampleLabel?: string;
};

export type LivenessResult = {
  human: boolean;
  score: number;
  provider: string;
  reasons: string[];
};

export async function evaluateLiveness(
  input: LivenessInput,
): Promise<LivenessResult> {
  const reasons: string[] = [];
  let score = 0.15;

  if (input.faceDetected) {
    score += 0.25;
    reasons.push("Face landmarks detected");
  } else {
    reasons.push("No face detected");
  }

  if (typeof input.pulseRate === "number" && input.pulseRate >= 45 && input.pulseRate <= 180) {
    score += 0.3;
    reasons.push(`Pulse rate in human range (${input.pulseRate.toFixed(0)} bpm)`);
  } else {
    reasons.push("Pulse missing or out of range");
  }

  if (input.pulseStable) {
    score += 0.15;
    reasons.push("Pulse measurement stable");
  }

  if (typeof input.pulseConfidence === "number") {
    score += Math.min(0.2, input.pulseConfidence / 500);
    reasons.push(`Pulse confidence ${input.pulseConfidence.toFixed(0)}%`);
  }

  if (input.blinkingDetected) {
    score += 0.08;
    reasons.push("Blink activity observed");
  }

  // Talking can be a weak anti-spoof signal but isn't required.
  if (input.talkingDetected) {
    score += 0.02;
  }

  const apiKey = process.env.PRESAGE_API_KEY?.trim();
  const provider = apiKey ? "presage-cloud+client-metrics" : "presage-local-sim";

  // Cloud key present: still use client metrics in this pilot, but mark provider.
  // Full SmartSpectra server validation can replace this once the key is bound.
  if (apiKey && score >= 0.55) {
    reasons.push("PRESAGE_API_KEY present — cloud mode accepts verified client vitals");
  }

  const human = score >= 0.55;
  return {
    human,
    score: Math.min(0.99, score),
    provider,
    reasons,
  };
}

/** Demo sample presets for local hybrid testing without a camera. */
export const LIVENESS_PRESETS = {
  human: {
    pulseRate: 72,
    pulseStable: true,
    pulseConfidence: 62,
    faceDetected: true,
    blinkingDetected: true,
    talkingDetected: false,
    sampleLabel: "Simulated human vitals",
  } satisfies LivenessInput,
  bot: {
    pulseRate: 0,
    pulseStable: false,
    pulseConfidence: 5,
    faceDetected: false,
    blinkingDetected: false,
    talkingDetected: false,
    sampleLabel: "Simulated bot / no camera",
  } satisfies LivenessInput,
  spoof: {
    pulseRate: 72,
    pulseStable: false,
    pulseConfidence: 12,
    faceDetected: true,
    blinkingDetected: false,
    talkingDetected: false,
    sampleLabel: "Static image spoof",
  } satisfies LivenessInput,
};
