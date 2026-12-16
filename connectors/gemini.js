// Gemini API (Best Use of Gemini API). Docs: https://ai.google.dev/api/generate-content
// 1. match: rank which challenges a project fits, with the missing proof for each.
// 2. draft: draft a Ducky answer from event facts only, for a coach to approve.
// 3. Both ask for JSON and check it, so a malformed answer falls back instead of breaking the page.
const { call, need, text, ConnectorError } = require("./http");
const MODEL = "gemini-2.5-flash";
async function generate(env, fetchFn, prompt, schema) {
  need(env, ["GEMINI_API_KEY"]);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL || MODEL}:generateContent`;
  const r = await call(fetchFn, url, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json", responseSchema: schema } }) });
  const j = await r.json(), raw = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts.map((p) => p.text || "").join("");
  try { return JSON.parse(raw); } catch (e) { throw new ConnectorError("bad_json", "Gemini did not return JSON"); }
}
module.exports = {
  id: "gemini", env: ["GEMINI_API_KEY"],
  ops: {
    async match(input, { env, fetch }) {
      need(env, ["GEMINI_API_KEY"]);
      const list = (input.challenges || []).slice(0, 20);
      if (!list.length) throw new ConnectorError("bad_input", "No challenges to match");
      const out = await generate(env, fetch, `You help a hackathon team see which prize challenges their project fits. Use only the facts below. Never rank teams or pick winners.
Project pitch: ${text(input.pitch, 600, "pitch")}
Tech used: ${(input.stack || []).join(", ") || "not listed"}
Challenges:\n${list.map((c) => `- ${c.id}: ${c.name}. ${c.about || ""}`).join("\n")}
For each challenge give fit 0-100, one short reason, and what proof is missing.`,
        { type: "ARRAY", items: { type: "OBJECT", properties: { id: { type: "STRING" }, fit: { type: "INTEGER" }, why: { type: "STRING" }, missing: { type: "STRING" } }, required: ["id", "fit", "why"] } });
      const ids = new Set(list.map((c) => c.id));
      const rows = (Array.isArray(out) ? out : []).filter((x) => ids.has(x.id)).map((x) => ({ id: x.id, fit: Math.max(0, Math.min(100, Math.round(+x.fit || 0))), why: String(x.why || "").slice(0, 200), missing: String(x.missing || "").slice(0, 200) }));
      if (!rows.length) throw new ConnectorError("bad_json", "Gemini named no known challenge");
      return rows.sort((a, b) => b.fit - a.fit);
    },
    async draft(input, { env, fetch }) {
      need(env, ["GEMINI_API_KEY"]);
      const out = await generate(env, fetch, `You are Ducky, a helper at a hackathon. Answer in at most 3 short sentences using only these facts. If the facts do not answer it, say who to ask. Never share codes, emails or phone numbers.
Facts:\n${text(input.facts, 3000, "facts")}\nQuestion: ${text(input.question, 300, "question")}`,
        { type: "OBJECT", properties: { answer: { type: "STRING" } }, required: ["answer"] });
      const a = String(out.answer || "").trim();
      if (!a) throw new ConnectorError("bad_json", "Empty answer");
      if (/@|\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/.test(a)) throw new ConnectorError("unsafe", "Answer looked like it had contact details");
      return { answer: a.slice(0, 600), needsApproval: true };
    },
  },
};
