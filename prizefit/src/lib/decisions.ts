import { getRuntimeMode } from "@/lib/runtime";
import type { DecisionAnswer } from "@/lib/types";

type NoulQuestion = {
  type: "noul";
  instructions: string;
};

type ChoiceQuestion = {
  type: "choice";
  instructions: string;
  criteria: Record<string, string>;
};

type ScoreQuestion = {
  type: "score";
  instructions: string;
  criteria: string[];
};

export type DecisionQuestion = NoulQuestion | ChoiceQuestion | ScoreQuestion;

function clamp01(n: number): number {
  return Math.min(0.99, Math.max(0.01, n));
}

function localDecide(
  state: string,
  questions: Record<string, DecisionQuestion>,
): DecisionAnswer[] {
  const lower = state.toLowerCase();
  const answers: DecisionAnswer[] = [];

  for (const [key, q] of Object.entries(questions)) {
    if (q.type === "noul") {
      let score = 0.35;
      const instr = q.instructions.toLowerCase();
      if (instr.includes("registered")) {
        score = lower.includes('"registered":true') || lower.includes('"registered": true')
          ? 0.92
          : 0.18;
      } else if (instr.includes("checked")) {
        score = lower.includes('"checked_in":true') || lower.includes('"checked_in": true')
          ? 0.9
          : 0.25;
      } else if (instr.includes("human") || instr.includes("bot")) {
        score =
          lower.includes('"human_verified":true') || lower.includes('"human_verified": true')
            ? 0.88
            : 0.22;
      } else if (instr.includes("cloudflare") || instr.includes("workers")) {
        score =
          lower.includes("cloudflare") || lower.includes("workers.dev") || lower.includes("pages.dev")
            ? 0.86
            : 0.28;
      } else if (instr.includes("solana") || instr.includes("wallet")) {
        score =
          lower.includes('"has_wallet":true') || lower.includes('"has_wallet": true')
            ? 0.88
            : 0.25;
      } else if (instr.includes("presage") || instr.includes("liveness")) {
        score =
          lower.includes('"human_verified":true') || lower.includes('"human_verified": true')
            ? 0.84
            : 0.3;
      } else if (instr.includes("decision") || instr.includes("system-one") || instr.includes("jev")) {
        score =
          lower.includes("decision") ||
          lower.includes("gemini") ||
          lower.includes("prizefit") ||
          (lower.includes("challenge_slugs") && lower.includes("best-decisions"))
            ? 0.9
            : 0.45;
      } else if (instr.includes("tools for mlhers") || instr.includes("coaches")) {
        score = lower.includes("coach") || lower.includes("organizer") || lower.includes("prizefit")
          ? 0.82
          : 0.4;
      } else if (instr.includes("mymlh") || instr.includes("core")) {
        score =
          lower.includes('"registered":true') || lower.includes("roster") || lower.includes("mymlh")
            ? 0.78
            : 0.35;
      } else if (instr.includes("partner")) {
        score =
          lower.includes("cloudflare") ||
          lower.includes("presage") ||
          lower.includes("solana") ||
          lower.includes("partner")
            ? 0.8
            : 0.4;
      } else if (instr.includes("overall") || instr.includes("crowd")) {
        score = lower.includes('"desc_len"') || lower.length > 120 ? 0.72 : 0.4;
      } else {
        score = lower.length > 80 ? 0.6 : 0.4;
      }
      answers.push({
        key,
        type: "noul",
        value: clamp01(score),
        confidence: 0.74,
        provider: "local-heuristic",
      });
    } else if (q.type === "choice") {
      const options = Object.keys(q.criteria);
      let pick = options[0] ?? "unknown";
      for (const opt of options) {
        if (lower.includes(opt.toLowerCase())) {
          pick = opt;
          break;
        }
      }
      if (
        options.includes("eligible") &&
        (lower.includes("github.com") || lower.includes("demo"))
      ) {
        pick = "eligible";
      }
      const probabilities = Object.fromEntries(
        options.map((o) => [o, o === pick ? 0.72 : 0.28 / Math.max(options.length - 1, 1)]),
      );
      answers.push({
        key,
        type: "choice",
        value: pick,
        confidence: 0.7,
        probabilities,
        provider: "local-heuristic",
      });
    } else {
      const levels = q.criteria;
      const idx = Math.min(
        levels.length - 1,
        Math.max(0, Math.floor(lower.length / 120)),
      );
      answers.push({
        key,
        type: "score",
        value: idx + 1,
        confidence: 0.68,
        probabilities: Object.fromEntries(
          levels.map((_, i) => [String(i + 1), i === idx ? 0.55 : 0.45 / Math.max(levels.length - 1, 1)]),
        ),
        provider: "local-heuristic",
      });
    }
  }

  return answers;
}

async function geminiDecide(
  state: string,
  questions: Record<string, DecisionQuestion>,
): Promise<DecisionAnswer[] | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;

  const body = {
    model: "gemini-decision-1",
    input: state,
    questions,
  };

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/decisions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    console.error("Gemini Decisions failed", res.status, await res.text());
    return null;
  }

  const data = (await res.json()) as {
    answers?: Record<
      string,
      {
        noul?: number;
        choice?: string;
        score?: number;
        confidence?: number;
        probabilities?: Record<string, number>;
      }
    >;
  };

  return Object.entries(data.answers ?? {}).map(([k, a]) => {
    if (typeof a.noul === "number") {
      return {
        key: k,
        type: "noul" as const,
        value: a.noul,
        confidence: a.confidence ?? 0.5,
        provider: "gemini-decision-1",
      };
    }
    if (typeof a.choice === "string") {
      return {
        key: k,
        type: "choice" as const,
        value: a.choice,
        confidence: a.confidence ?? 0.5,
        probabilities: a.probabilities,
        provider: "gemini-decision-1",
      };
    }
    return {
      key: k,
      type: "score" as const,
      value: a.score ?? 0,
      confidence: a.confidence ?? 0.5,
      probabilities: a.probabilities,
      provider: "gemini-decision-1",
    };
  });
}

async function jevDecide(
  state: string,
  questions: Record<string, DecisionQuestion>,
): Promise<DecisionAnswer[] | null> {
  const key = process.env.DO_MODEL_ACCESS_KEY?.trim();
  if (!key) return null;

  const res = await fetch("https://inference.do-ai.run/v1/systemone", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "typesafe-jev-1.13.0",
      state,
      questions,
    }),
  });

  if (!res.ok) {
    console.error("Jev failed", res.status, await res.text());
    return null;
  }

  const data = (await res.json()) as {
    answers?: Record<
      string,
      {
        noul?: number;
        choice?: string;
        score?: number;
        confidence?: number;
        probabilities?: Record<string, number>;
      }
    >;
  };

  return Object.entries(data.answers ?? {}).map(([k, a]) => {
    if (typeof a.noul === "number") {
      return {
        key: k,
        type: "noul" as const,
        value: a.noul,
        confidence: a.confidence ?? 0.5,
        provider: "jev-digitalocean",
      };
    }
    if (typeof a.choice === "string") {
      return {
        key: k,
        type: "choice" as const,
        value: a.choice,
        confidence: a.confidence ?? 0.5,
        probabilities: a.probabilities,
        provider: "jev-digitalocean",
      };
    }
    return {
      key: k,
      type: "score" as const,
      value: a.score ?? 0,
      confidence: a.confidence ?? 0.5,
      probabilities: a.probabilities,
      provider: "jev-digitalocean",
    };
  });
}

export async function runDecisions(
  state: string,
  questions: Record<string, DecisionQuestion>,
): Promise<DecisionAnswer[]> {
  // Prefer real partner models whenever keys exist (published app binds GEMINI_API_KEY).
  const gemini = await geminiDecide(state, questions);
  if (gemini?.length) return gemini;
  const jev = await jevDecide(state, questions);
  if (jev?.length) return jev;
  void getRuntimeMode();
  return localDecide(state, questions);
}
