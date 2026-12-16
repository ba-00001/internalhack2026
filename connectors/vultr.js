// Vultr (Best Use of Vultr). Docs: https://www.vultr.com/api/
// The app's API and webhooks run on a Vultr instance near the event (see deploy/vultr/).
// 1. webhook: push an event change (agenda, check-in count, winners) to an organizer's site, signed with HMAC.
// 2. health: confirm the Vultr account and list running instances and their regions, for the staff page.
// Edge cases: only https targets, no private or local addresses, signed body, short timeout, one retry on 5xx.
const crypto = require("crypto");
const { call, need, text, ConnectorError } = require("./http");
const EVENTS = ["agenda.changed", "checkin.count", "winners.public", "project.submitted"];
function safeUrl(u) {
  let x; try { x = new URL(u); } catch (e) { throw new ConnectorError("bad_input", "Not a URL"); }
  if (x.protocol !== "https:") throw new ConnectorError("bad_input", "Webhook must use https");
  if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1)/i.test(x.hostname)) throw new ConnectorError("bad_input", "Private addresses are not allowed");
  return x.toString();
}
const sign = (secret, body, ts) => "t=" + ts + ",v1=" + crypto.createHmac("sha256", secret).update(ts + "." + body).digest("hex");
module.exports = {
  id: "vultr", env: ["VULTR_API_KEY", "WEBHOOK_SECRET"], EVENTS, sign, safeUrl,
  ops: {
    async webhook(input, { env, fetch }) {
      need(env, ["WEBHOOK_SECRET"]);
      if (!EVENTS.includes(input.event)) throw new ConnectorError("bad_input", "Unknown event " + input.event);
      const url = safeUrl(text(input.url, 500, "url")), ts = Math.floor(Date.now() / 1000), body = JSON.stringify({ event: input.event, eventId: input.eventId, data: input.data || {}, sentAt: new Date(ts * 1000).toISOString() });
      const opt = { method: "POST", headers: { "content-type": "application/json", "ducky-signature": sign(env.WEBHOOK_SECRET, body, ts) }, body };
      try { const r = await call(fetch, url, opt, 8000); return { delivered: true, status: r.status, tries: 1 }; }
      catch (e) { if (!/^http_5|timeout|network/.test(e.code)) throw e; const r = await call(fetch, url, opt, 8000); return { delivered: true, status: r.status, tries: 2 }; }
    },
    async health(input, { env, fetch }) {
      need(env, ["VULTR_API_KEY"]);
      const r = await call(fetch, "https://api.vultr.com/v2/instances?per_page=25", { headers: { authorization: "Bearer " + env.VULTR_API_KEY } });
      const j = await r.json();
      return { instances: (j.instances || []).map((i) => ({ label: i.label, region: i.region, status: i.status, power: i.power_status })) };
    },
  },
};
