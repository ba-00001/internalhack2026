// Runs a partner connector. Without the partner's keys it answers live:false with a reason, and the app uses its fallback.
// Writes (anything that spends credits or posts somewhere) also need PARTNER_API_TOKEN, so the public demo can't spend them.
const { ConnectorError } = require("./http");
const ALL = ["gemini", "elevenlabs", "grok", "snowflake", "mongodb", "tigerdata", "vultr", "godaddy", "dottech", "solana", "dev", "devrelay", "entire"].map((id) => require("./" + id));
const BY = Object.fromEntries(ALL.map((c) => [c.id, c]));
const READS = new Set(["mongodb.load", "tigerdata.arrivals", "tigerdata.pace", "solana.verify", "vultr.health", "solana.balance", "godaddy.check", "dottech.check", "dottech.dns", "entire.sessions", "entire.story"]);
function status(env) { return ALL.map((c) => ({ id: c.id, live: c.env.every((k) => env[k]), needs: c.env.filter((k) => !env[k]), ops: Object.keys(c.ops) })); }
async function run(p, op, input, ctx) {
  const c = BY[p];
  if (!c || !c.ops[op] || op === "setup" && !ctx.admin) return { live: false, reason: "unknown", msg: "No such connector or action" };
  if (!READS.has(p + "." + op) && ctx.env.PARTNER_API_TOKEN && ctx.token !== ctx.env.PARTNER_API_TOKEN) return { live: false, reason: "locked", msg: "This action needs the event's API token" };
  if (!READS.has(p + "." + op) && !ctx.env.PARTNER_API_TOKEN) return { live: false, reason: "locked", msg: "Set PARTNER_API_TOKEN to allow actions that spend credits or post" };
  try { return { live: true, data: await c.ops[op](input || {}, ctx) }; }
  catch (e) { return { live: false, reason: e instanceof ConnectorError ? e.code : "error", msg: e instanceof ConnectorError ? e.message : "Connector failed" }; }
}
module.exports = { run, status, BY, READS };
