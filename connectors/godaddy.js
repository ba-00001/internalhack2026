// GoDaddy Registry, for MLH's "Best Domain Name from GoDaddy Registry": register the project's domain name with
// GoDaddy Registry. Calls go through the GoDaddy domains API (docs: https://developer.godaddy.com/doc/endpoint/domains).
// 1. check: turns the project name into a few domain names on GoDaddy Registry TLDs and checks which are free.
// 2. point: once the team owns the domain, points www at the demo (a CNAME), so judges open the real name.
// It never buys a domain: the team registers it themselves. Edge cases: names with spaces or emoji are cleaned,
// labels over 63 characters are cut, prices come back in millionths and are shown in dollars,
// and pointing a domain the account does not own says so.
const { call, need, ConnectorError } = require("./http");
const TLDS = [".co", ".us", ".biz", ".club", ".design", ".live"];
const label = (v) => String(v || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 63).replace(/-+$/, "");
const base = (env) => env.GODADDY_API_URL || "https://api.godaddy.com";
const auth = (env) => ({ authorization: "sso-key " + env.GODADDY_API_KEY + ":" + env.GODADDY_API_SECRET, accept: "application/json" });
function names(input) {
  const l = label(input.name);
  if (!l) throw new ConnectorError("bad_input", "The project needs a name with letters or numbers");
  return (input.tlds || TLDS).slice(0, 6).map((t) => l + (t.startsWith(".") ? t : "." + t));
}
module.exports = {
  id: "godaddy", env: ["GODADDY_API_KEY", "GODADDY_API_SECRET"], TLDS, label, names,
  ops: {
    async check(input, { env, fetch }) {
      need(env, ["GODADDY_API_KEY", "GODADDY_API_SECRET"]);
      const list = names(input);
      const r = await call(fetch, base(env) + "/v1/domains/available?checkType=FAST", { method: "POST", headers: Object.assign({ "content-type": "application/json" }, auth(env)), body: JSON.stringify(list) });
      const j = await r.json(), got = j.domains || [];
      return list.map((d) => { const x = got.find((g) => g.domain === d) || {}; return { domain: d, available: !!x.available, price: typeof x.price === "number" ? "$" + (x.price / 1e6).toFixed(2) : null }; })
        .sort((a, b) => b.available - a.available);
    },
    async point(input, { env, fetch }) {
      need(env, ["GODADDY_API_KEY", "GODADDY_API_SECRET"]);
      const domain = String(input.domain || "").toLowerCase().trim(), target = String(input.target || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      if (!/^[a-z0-9-]{1,63}(\.[a-z0-9-]{2,63})+$/.test(domain)) throw new ConnectorError("bad_input", "Not a domain name");
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(target)) throw new ConnectorError("bad_input", "Point it at a host name, like the Vercel app");
      try { await call(fetch, base(env) + "/v1/domains/" + domain + "/records/CNAME/www", { method: "PUT", headers: Object.assign({ "content-type": "application/json" }, auth(env)), body: JSON.stringify([{ data: target, ttl: 600 }]) }); }
      catch (e) { if (e.code === "http_404" || e.code === "http_422") throw new ConnectorError("not_owned", "This account does not own " + domain + ". Register it first."); throw e; }
      return { domain, www: target, ttl: 600 };
    },
  },
};
