// Prints which partners would run Live with the current settings, and what each one still needs.
// npm run partners   (reads .env if present; values are never printed)
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "..", ".env"), env = { ...process.env };
if (fs.existsSync(file)) for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && m[2] && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const { status } = require("../connectors");
const rows = status(env); let live = 0;
for (const r of rows) {
  if (r.live) live++;
  console.log((r.live ? "LIVE      " : "SIMULATED ") + r.id.padEnd(11) + r.ops.join(", ").padEnd(28) + (r.live ? "" : "needs " + r.needs.join(", ")));
}
console.log(`\n${live} of ${rows.length} partners live. Writes also need PARTNER_API_TOKEN: ${env.PARTNER_API_TOKEN ? "set" : "not set"}.`);
console.log("Partners marked SIMULATED still work: the app uses the built-in fallback and labels it Simulated.");
