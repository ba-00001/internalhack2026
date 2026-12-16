// POST /api/partners  { p, op, input }  ->  { live, data } or { live: false, reason, msg }
// GET  /api/partners                    ->  which partners are connected (names of missing settings only, never values)
const { run, status } = require("../connectors");
module.exports = async (req, res) => {
  res.setHeader("cache-control", "no-store");
  if (req.method === "GET") return res.status(200).json({ partners: status(process.env) });
  if (req.method !== "POST") return res.status(405).json({ live: false, reason: "method" });
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b.p !== "string" || typeof b.op !== "string") return res.status(400).json({ live: false, reason: "bad_input", msg: "Send { p, op, input }" });
  if (JSON.stringify(b.input || {}).length > 5e6) return res.status(413).json({ live: false, reason: "too_big" });
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  const out = await run(b.p, b.op, b.input, { env: process.env, fetch: globalThis.fetch, token });
  res.status(200).json(out);
};
