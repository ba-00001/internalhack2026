// Snowflake, for MLH's "Best Use of Snowflake API": use the LLMs in Snowflake Cortex through the Snowflake REST APIs.
// Docs: https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-rest-api
// 1. recap: Cortex writes a judges' one-paragraph recap of a project from its pitch, stack and proof.
// 2. feedback: Cortex scores hacker feedback from -1 to 1 (SNOWFLAKE.CORTEX.SENTIMENT through the SQL API),
//    so the organizer sees which part of the event went badly while it's still running.
// Edge cases: Cortex can answer as a stream (text/event-stream) or as JSON, and both are read; names and emails are
// taken out of feedback before it is sent; at most 50 comments a call; the account must be an account name, not a URL.
const { call, need, text, ConnectorError } = require("./http");
const NEEDS = ["SNOWFLAKE_ACCOUNT", "SNOWFLAKE_PAT"];
const CONTACT = /[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s().-]{8,}\d/g;
function host(env) {
  const a = String(env.SNOWFLAKE_ACCOUNT || "").trim().toLowerCase();
  if (!/^[a-z0-9_.-]+$/.test(a)) throw new ConnectorError("bad_input", "SNOWFLAKE_ACCOUNT should be the account name, like myorg-myaccount");
  return "https://" + a + ".snowflakecomputing.com";
}
const headers = (env) => ({ "content-type": "application/json", accept: "application/json, text/event-stream", authorization: "Bearer " + env.SNOWFLAKE_PAT, "x-snowflake-authorization-token-type": "PROGRAMMATIC_ACCESS_TOKEN" });
function readCortex(body) {
  if (typeof body !== "string") { const c = body && body.choices && body.choices[0]; return String((c && (c.message ? c.message.content : c.messages)) || ""); }
  return body.split("\n").filter((l) => l.startsWith("data:")).map((l) => { try { const c = JSON.parse(l.slice(5)).choices[0]; return (c.delta && (c.delta.content || c.delta.text)) || ""; } catch (e) { return ""; } }).join("");
}
module.exports = {
  id: "snowflake", env: NEEDS, readCortex,
  ops: {
    async recap(input, { env, fetch }) {
      need(env, NEEDS);
      const pitch = text(input.pitch, 600, "pitch"), stack = (input.stack || []).slice(0, 12).join(", "), proof = Object.values(input.proof || {}).join("; ").slice(0, 600);
      const r = await call(fetch, host(env) + "/api/v2/cortex/inference:complete", { method: "POST", headers: headers(env),
        body: JSON.stringify({ model: env.SNOWFLAKE_MODEL || "mistral-large2", stream: false, messages: [{ role: "system", content: "You write a 2-sentence recap of a hackathon project for judges. Use only the facts given. No names, no contact details." }, { role: "user", content: "Pitch: " + pitch + "\nBuilt with: " + stack + "\nProof: " + proof }] }) }, 30000);
      const type = (r.headers && r.headers.get && r.headers.get("content-type")) || "";
      const out = readCortex(/event-stream/.test(type) ? await r.text() : await r.json()).trim();
      if (!out) throw new ConnectorError("bad_json", "Cortex sent an empty recap");
      if (out.match(CONTACT)) throw new ConnectorError("refused", "The recap had contact details, so it was not used");
      return { recap: out.slice(0, 600), model: env.SNOWFLAKE_MODEL || "mistral-large2", needsApproval: true };
    },
    async feedback(input, { env, fetch }) {
      need(env, NEEDS);
      const list = (input.comments || []).map((c) => String(c || "").replace(CONTACT, "[removed]").trim().slice(0, 500)).filter(Boolean).slice(0, 50);
      if (!list.length) throw new ConnectorError("bad_input", "No feedback to score");
      const sql = "SELECT SNOWFLAKE.CORTEX.SENTIMENT(column1) FROM VALUES " + list.map(() => "(?)").join(", ");
      const bindings = Object.fromEntries(list.map((c, i) => [String(i + 1), { type: "TEXT", value: c }]));
      const r = await call(fetch, host(env) + "/api/v2/statements", { method: "POST", headers: headers(env), body: JSON.stringify({ statement: sql, timeout: 30, warehouse: env.SNOWFLAKE_WAREHOUSE || undefined, bindings }) }, 35000);
      const j = await r.json(), rows = j.data || [];
      if (rows.length !== list.length) throw new ConnectorError("bad_json", "Snowflake returned " + rows.length + " scores for " + list.length + " comments");
      const scored = list.map((c, i) => ({ text: c, score: Math.max(-1, Math.min(1, Number(rows[i][0]) || 0)) }));
      const avg = scored.reduce((a, b) => a + b.score, 0) / scored.length;
      return { average: Math.round(avg * 100) / 100, worst: scored.slice().sort((a, b) => a.score - b.score).slice(0, 3), count: scored.length };
    },
  },
};
