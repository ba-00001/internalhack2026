// Grok Bot, for MLH's "Build Your Hackathon A-Team with SpaceXSI" raffle: use Cursor as the core coding agent
// (this repo is built with Cursor) and add a Grok Bot automation to the workflow. Docs: https://docs.x.ai
// 1. triage: a Grok Bot reads a help request and sorts it (partner, topic, how urgent), so the right coach sees it first.
// 2. digest: a Grok Bot turns the last hour (agenda changes, open help requests) into one short post for hackers.
// Edge cases: Grok answers in prose instead of JSON (bad_json, the app sorts by keyword), an unknown partner is dropped,
// any reply with an email or phone number is refused, and requests are trimmed before they are sent.
const { call, need, text, ConnectorError } = require("./http");
const CONTACT = /[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s().-]{8,}\d/;
async function grok(env, fetch, system, user) {
  const r = await call(fetch, "https://api.x.ai/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + env.XAI_API_KEY },
    body: JSON.stringify({ model: env.XAI_MODEL || "grok-4", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) }, 30000);
  const j = await r.json(), raw = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  try { return JSON.parse(raw); } catch (e) { throw new ConnectorError("bad_json", "Grok did not answer in JSON"); }
}
module.exports = {
  id: "grok", env: ["XAI_API_KEY"],
  ops: {
    async triage(input, { env, fetch }) {
      need(env, ["XAI_API_KEY"]);
      const ask = text(input.text, 1000, "help request"), partners = (input.partners || []).map(String);
      const o = await grok(env, fetch, 'You sort hackathon help requests. Answer JSON {"partner": one of the given ids or "", "topic": short words, "urgent": true if the team is blocked or the deadline is near}. Never add contact details.',
        "Partner ids: " + partners.join(", ") + "\nRequest: " + ask);
      return { partner: partners.includes(o.partner) ? o.partner : "", topic: String(o.topic || "").slice(0, 60), urgent: !!o.urgent };
    },
    async digest(input, { env, fetch }) {
      need(env, ["XAI_API_KEY"]);
      const facts = text(input.facts, 4000, "facts");
      const o = await grok(env, fetch, 'You write a short hourly update for hackers at an in-person hackathon. Use only the facts given. At most 3 short sentences. Answer JSON {"post": "..."}.', facts);
      const post = String(o.post || "").trim();
      if (!post) throw new ConnectorError("bad_json", "Grok sent an empty post");
      if (CONTACT.test(post)) throw new ConnectorError("refused", "The post had contact details, so it was not used");
      return { post: post.slice(0, 500), needsApproval: true };
    },
  },
};
