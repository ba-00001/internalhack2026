/**
 * Presage / SmartSpectra adapter.
 * Local simulated viewers may use deterministic presets.
 * Published apps never trust client vitals — only a Presage server round-trip.
 */

export type LivenessInput = {
  pulseRate?: number;
  pulseStable?: boolean;
  pulseConfidence?: number;
  faceDetected?: boolean;
  blinkingDetected?: boolean;
  talkingDetected?: boolean;
  sampleLabel?: string;
  /** Opaque session/token from Presage client SDK when available. */
  presageSessionId?: string;
};

export type LivenessResult = {
  human: boolean;
  score: number;
  provider: string;
  reasons: string[];
};

export function isPublishedRuntime(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

function scoreClientVitals(input: LivenessInput): LivenessResult {
  const reasons: string[] = [];
  let score = 0.15;

  if (input.faceDetected) {
    score += 0.25;
    reasons.push("Face landmarks detected");
  } else {
    reasons.push("No face detected");
  }

  if (
    typeof input.pulseRate === "number" &&
    input.pulseRate >= 45 &&
    input.pulseRate <= 180
  ) {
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

  if (input.talkingDetected) {
    score += 0.02;
  }

  return {
    human: score >= 0.55,
    score: Math.min(0.99, score),
    provider: "presage-local-sim",
    reasons,
  };
}

/**
 * Server-side Presage check. Requires PRESAGE_API_KEY and a session id from the SDK.
 * Fails closed when the upstream call is unavailable or rejects the session.
 */
async function verifyPresageSession(
  apiKey: string,
  sessionId: string,
): Promise<LivenessResult> {
  try {
    const res = await fetch("https://api.presagetech.com/v1/sessions/verify", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ session_id: sessionId }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        human: false,
        score: 0.01,
        provider: "presage-api",
        reasons: [
          `Presage verify failed (${res.status})`,
          text.slice(0, 120),
        ],
      };
    }

    const data = (await res.json().catch(() => ({}))) as {
      human?: boolean;
      score?: number;
      pulse_stable?: boolean;
    };

    const score =
      typeof data.score === "number"
        ? Math.min(0.99, Math.max(0.01, data.score))
        : data.human
          ? 0.9
          : 0.1;

    return {
      human: Boolean(data.human) || score >= 0.55,
      score,
      provider: "presage-api",
      reasons: ["Verified via Presage session API"],
    };
  } catch (error) {
    return {
      human: false,
      score: 0.01,
      provider: "presage-api",
      reasons: [
        "Presage upstream unreachable",
        error instanceof Error ? error.message : "unknown error",
      ],
    };
  }
}

export async function evaluateLiveness(
  input: LivenessInput,
  options: { allowLocalSim: boolean },
): Promise<LivenessResult> {
  const apiKey = process.env.PRESAGE_API_KEY?.trim();

  // Published / non-local: never trust client vitals or presets.
  if (!options.allowLocalSim) {
    if (!apiKey) {
      return {
        human: false,
        score: 0.01,
        provider: "presage-unavailable",
        reasons: [
          "Presage server verification required in cloud",
          "PRESAGE_API_KEY is not configured",
        ],
      };
    }
    if (!input.presageSessionId?.trim()) {
      return {
        human: false,
        score: 0.01,
        provider: "presage-api",
        reasons: [
          "Missing Presage session id from the SmartSpectra SDK",
          "Client vitals/presets are ignored in cloud",
        ],
      };
    }
    return verifyPresageSession(apiKey, input.presageSessionId.trim());
  }

  // Local simulated viewer only.
  return scoreClientVitals(input);
}

export function humanGateRequired(): boolean {
  // Require a human attestation only when Presage can actually verify (key present)
  // or when running local sim (so the demo still teaches the flow).
  if (!isPublishedRuntime()) return true;
  return Boolean(process.env.PRESAGE_API_KEY?.trim());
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
