// Tiger Data (Best Use of Tiger Data: "innovative, impactful, performance-driven"). Docs: https://docs.tigerdata.com/
// TimescaleDB on managed PostgreSQL. The record stays in Atlas. Tiger Data keeps what changes over time.
// 1. log: append an event (check-in, seat, loan, visit). A unique key makes retries and double scans count once.
// 2. arrivals: check-ins per time bucket (time_bucket), for the live chart and the HCM report.
// 3. pace: judge visits per hour, so the organizer sees early whether judging will finish on time.
const { need, ConnectorError, text } = require("./http");
const KINDS = ["checkin", "seat", "loan", "return", "visit", "submit"], BUCKETS = { "5m": "5 minutes", "15m": "15 minutes", "1h": "1 hour" };
const SETUP = `CREATE TABLE IF NOT EXISTS ducky_events (event_id text NOT NULL, kind text NOT NULL, key text NOT NULL, at timestamptz NOT NULL DEFAULT now(), UNIQUE (event_id, kind, key, at));
SELECT create_hypertable('ducky_events', by_range('at'), if_not_exists => TRUE);`;
let pool = null;
async function q(ctx, sql, args) {
  if (ctx.pg) return ctx.pg.query(sql, args);
  need(ctx.env, ["TIGER_DATABASE_URL"]);
  if (!pool) { let Pool; try { ({ Pool } = require("pg")); } catch (e) { throw new ConnectorError("not_installed", "Run npm install pg"); } pool = new Pool({ connectionString: ctx.env.TIGER_DATABASE_URL, ssl: { rejectUnauthorized: true }, max: 3, connectionTimeoutMillis: 6000 }); }
  try { return await pool.query(sql, args); } catch (e) { throw new ConnectorError(/ssl|certificate/i.test(e.message) ? "ssl" : "db", e.message.slice(0, 120)); }
}
const ev = (x) => text(x.eventId, 80, "eventId");
module.exports = {
  id: "tigerdata", env: ["TIGER_DATABASE_URL"], KINDS, BUCKETS, SETUP,
  ops: {
    async setup(input, ctx) { await q(ctx, SETUP, []); return { ok: true }; },
    async log(input, ctx) {
      if (!KINDS.includes(input.kind)) throw new ConnectorError("bad_input", "Unknown kind " + input.kind);
      const at = input.at ? new Date(input.at) : new Date(); if (isNaN(at)) throw new ConnectorError("bad_input", "Bad time");
      // A check-in happens once per person per event, whatever time a retry carries.
      const once = input.kind === "checkin" || input.kind === "submit";
      const r = once
        ? await q(ctx, "INSERT INTO ducky_events (event_id, kind, key, at) SELECT $1, $2, $3, $4 WHERE NOT EXISTS (SELECT 1 FROM ducky_events WHERE event_id = $1 AND kind = $2 AND key = $3)", [ev(input), input.kind, text(input.key, 120, "key"), at])
        : await q(ctx, "INSERT INTO ducky_events (event_id, kind, key, at) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING", [ev(input), input.kind, text(input.key, 120, "key"), at]);
      return { added: r.rowCount === 1 };
    },
    async arrivals(input, ctx) {
      const b = BUCKETS[input.bucket || "15m"]; if (!b) throw new ConnectorError("bad_input", "Bucket must be 5m, 15m or 1h");
      const r = await q(ctx, `SELECT time_bucket($2::interval, at) AS t, count(*)::int AS n FROM ducky_events WHERE event_id = $1 AND kind = 'checkin' GROUP BY t ORDER BY t`, [ev(input), b]);
      return r.rows.map((x) => ({ t: new Date(x.t).toISOString(), n: x.n }));
    },
    async pace(input, ctx) {
      const r = await q(ctx, `SELECT time_bucket('1 hour', at) AS t, count(*)::int AS n FROM ducky_events WHERE event_id = $1 AND kind = 'visit' GROUP BY t ORDER BY t`, [ev(input)]);
      const rows = r.rows.map((x) => ({ t: new Date(x.t).toISOString(), n: x.n })), last = rows.length ? rows[rows.length - 1].n : 0, left = Math.max(0, Number(input.needed || 0) - rows.reduce((a, x) => a + x.n, 0));
      return { perHour: rows, left, hoursLeft: last ? +(left / last).toFixed(1) : null };
    },
  },
};
