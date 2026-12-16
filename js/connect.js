/* Browser side of the partner connectors. Tries the live connector at /api/partners. If the partner isn't connected,
   the server isn't there, or anything fails, it uses Ducky.offline() and says so. A result always has
   { live, data, reason, msg }, so the page can label which one ran. */
(function () {
  const D = window.Ducky; let status = null, statusAt = 0;
  const TOKEN = "ducky-partner-token";
  D.partnerToken = (v) => { try { if (v === undefined) return sessionStorage.getItem(TOKEN) || ""; if (v) sessionStorage.setItem(TOKEN, v); else sessionStorage.removeItem(TOKEN); } catch (e) { /* private mode */ } status = null; return v || ""; };
  async function getJSON(url, opt) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try { const r = await fetch(url, Object.assign({ signal: ctl.signal }, opt)); return (r.headers.get("content-type") || "").includes("json") ? await r.json() : null; }
    catch (e) { return null; } finally { clearTimeout(t); }
  }
  D.partnerStatus = async () => {
    if (status && Date.now() - statusAt < 60000) return status;
    const j = await getJSON("/api/partners"); statusAt = Date.now();
    status = j && Array.isArray(j.partners) ? j.partners : []; return status;
  };
  D.connect = async (s, p, op, input) => {
    const st = await D.partnerStatus(), row = st.find((x) => x.id === p);
    let reason = st.length ? "not_configured" : "offline", msg = st.length ? "Not connected: needs " + (row ? row.needs.join(", ") : "keys") : "The partner server isn't running here";
    if (row && row.live) {
      const tok = D.partnerToken(), j = await getJSON("/api/partners", { method: "POST", headers: Object.assign({ "content-type": "application/json" }, tok ? { authorization: "Bearer " + tok } : {}), body: JSON.stringify({ p, op, input: input || {} }) });
      if (j && j.live) return { live: true, data: j.data, reason: "", msg: "Live" };
      if (j) { reason = j.reason || "error"; msg = j.msg || "The partner call failed"; } else { reason = "offline"; msg = "Could not reach the server"; }
    }
    return { live: false, data: D.offline(s, p, op, input), reason, msg };
  };
  /* ElevenLabs audio if we got it, else the browser's own voice, else nothing (text stays on screen). */
  D.play = (r) => {
    const d = r && r.data; if (!d) return "none";
    if (d.audio) { const a = new Audio(d.audio); a.play().catch(() => {}); return "elevenlabs"; }
    if (window.speechSynthesis && d.text) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(d.text); u.rate = 1.05; speechSynthesis.speak(u); return "browser"; }
    return "none";
  };
})();
