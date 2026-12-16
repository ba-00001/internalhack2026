// .Tech domains (Radix), for MLH's "Best .Tech Domain Name": give the project a .tech name. Registration happens
// on get.tech with the MLH offer; this connector checks names through public RDAP, so it needs no key.
// 1. check: turns the project name into a few .tech names and asks the .tech registry's RDAP which are taken.
// 2. dns: the records to add once the team owns the name, so it opens the demo (www CNAME and an apex redirect note).
// Edge cases: RDAP answers 404 for a free name (that is not an error), a 429 means slow down,
// names are cleaned the same way as GoDaddy's, and it never registers anything.
const { call, ConnectorError } = require("./http");
const { label } = require("./godaddy");
const RDAP = (env) => (env.TECH_RDAP_URL || "https://rdap.centralnic.com/tech").replace(/\/$/, "");
function names(input) {
  const l = label(input.name);
  if (!l) throw new ConnectorError("bad_input", "The project needs a name with letters or numbers");
  return [l, l.replace(/-/g, ""), l + "-app", "get" + l.replace(/-/g, "")].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).map((x) => x + ".tech");
}
module.exports = {
  id: "dottech", env: [], names,
  ops: {
    async check(input, { env, fetch }) {
      const out = [];
      for (const d of names(input)) {
        try { await call(fetch, RDAP(env) + "/domain/" + d, { headers: { accept: "application/rdap+json" } }, 8000); out.push({ domain: d, available: false }); }
        catch (e) { if (e.code === "http_404") out.push({ domain: d, available: true, register: "https://get.tech/mlh" }); else throw e; }
      }
      return out.sort((a, b) => b.available - a.available);
    },
    async dns(input) {
      const domain = String(input.domain || "").toLowerCase().trim(), target = String(input.target || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      if (!/^[a-z0-9-]{1,63}\.tech$/.test(domain)) throw new ConnectorError("bad_input", "Not a .tech name");
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(target)) throw new ConnectorError("bad_input", "Point it at a host name, like the Vercel app");
      return { domain, records: [{ type: "CNAME", name: "www", value: target, ttl: 600 }], note: "Add this in get.tech's DNS settings, then forward " + domain + " to www." + domain + "." };
    },
  },
};
