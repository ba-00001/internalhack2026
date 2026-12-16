// Small helpers shared by the connectors. No dependencies.
class ConnectorError extends Error { constructor(code, msg) { super(msg || code); this.code = code; } }
async function call(fetchFn, url, opt, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 15000);
  let r;
  try { r = await fetchFn(url, Object.assign({}, opt, { signal: ctl.signal })); }
  catch (e) { throw new ConnectorError(e.name === "AbortError" ? "timeout" : "network", "Could not reach " + new URL(url).host); }
  finally { clearTimeout(t); }
  if (r.status === 401 || r.status === 403) throw new ConnectorError("auth", "The key was refused (" + r.status + ")");
  if (r.status === 429) throw new ConnectorError("rate_limit", "Rate limit or quota reached");
  if (!r.ok) throw new ConnectorError("http_" + r.status, "Partner answered " + r.status);
  return r;
}
const need = (env, keys) => { const miss = keys.filter((k) => !env[k]); if (miss.length) throw new ConnectorError("not_configured", "Missing " + miss.join(", ")); };
const text = (v, max, name) => { v = String(v == null ? "" : v).trim(); if (!v) throw new ConnectorError("bad_input", (name || "text") + " is empty"); return v.slice(0, max); };
module.exports = { ConnectorError, call, need, text };
