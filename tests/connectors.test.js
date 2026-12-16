/* Run: node --test tests/connectors.test.js  — every partner connector, with a fake fetch, a fake Atlas and a fake Postgres. */
const test = require("node:test"), assert = require("node:assert"), crypto = require("crypto");
const { run } = require("../connectors"), G = require("../connectors/gemini"), E = require("../connectors/elevenlabs"), V = require("../connectors/vultr"), S = require("../connectors/solana");
const res = (status, body, type) => ({ ok: status < 300, status, json: async () => body, arrayBuffer: async () => Buffer.from("mp3"), headers: { get: () => type || "application/json" } });
const fake = (...answers) => { const calls = []; const f = async (url, opt) => { calls.push({ url, opt }); const a = answers.shift(); if (a instanceof Error) throw a; return a; }; f.calls = calls; return f; };
const ctx = (env, fetch, more) => Object.assign({ env: Object.assign({ PARTNER_API_TOKEN: "t" }, env), fetch, token: "t" }, more || {});
const gem = (obj) => res(200, { candidates: [{ content: { parts: [{ text: typeof obj === "string" ? obj : JSON.stringify(obj) }] } }] });

test("no keys: says what is missing; no token: writes stay locked; reads don't need it", async () => {
  assert.deepStrictEqual((await run("gemini", "match", {}, ctx({}, fake()))).reason, "not_configured");
  assert.strictEqual((await run("dev", "draft", {}, { env: { DEV_API_KEY: "k" }, fetch: fake() })).reason, "locked");
  assert.strictEqual((await run("dev", "draft", {}, { env: { DEV_API_KEY: "k", PARTNER_API_TOKEN: "t" }, fetch: fake(), token: "x" })).reason, "locked");
  assert.strictEqual((await run("nope", "x", {}, ctx({}, fake()))).reason, "unknown");
  assert.strictEqual((await run("mongodb", "setup", {}, ctx({}, fake()))).reason, "unknown");
});

test("Gemini match keeps known challenges only, clamps fit, sorts; plain text falls back", async () => {
  const f = fake(gem([{ id: "c_gemini", fit: 140, why: "uses it" }, { id: "c_made_up", fit: 99, why: "?" }, { id: "c_eleven", fit: 20, why: "no voice" }]));
  const r = await run("gemini", "match", { pitch: "Flood map", stack: ["Gemini API"], challenges: [{ id: "c_gemini", name: "G" }, { id: "c_eleven", name: "E" }] }, ctx({ GEMINI_API_KEY: "k" }, f));
  assert.ok(r.live); assert.deepStrictEqual(r.data.map((x) => [x.id, x.fit]), [["c_gemini", 100], ["c_eleven", 20]]);
  assert.strictEqual(f.calls[0].opt.headers["x-goog-api-key"], "k");
  assert.strictEqual(JSON.parse(f.calls[0].opt.body).generationConfig.responseMimeType, "application/json");
  assert.strictEqual((await run("gemini", "match", { pitch: "x", challenges: [{ id: "a" }] }, ctx({ GEMINI_API_KEY: "k" }, fake(gem("Sure! Here you go"))))).reason, "bad_json");
  assert.strictEqual((await run("gemini", "match", { pitch: "x", challenges: [{ id: "a" }] }, ctx({ GEMINI_API_KEY: "k" }, fake(res(429, {}))))).reason, "rate_limit");
});

test("Gemini draft needs approval and refuses contact details", async () => {
  const ok = await run("gemini", "draft", { question: "When is lunch?", facts: "Lunch 12:00" }, ctx({ GEMINI_API_KEY: "k" }, fake(gem({ answer: "Lunch is at noon." }))));
  assert.deepStrictEqual(ok.data, { answer: "Lunch is at noon.", needsApproval: true });
  const bad = await run("gemini", "draft", { question: "Email?", facts: "x" }, ctx({ GEMINI_API_KEY: "k" }, fake(gem({ answer: "Write to rosa@example.com" }))));
  assert.strictEqual(bad.reason, "unsafe");
});

test("ElevenLabs: audio comes back as a data URL, long text is cut at a sentence, quota falls back", async () => {
  const f = fake(res(200, null, "audio/mpeg")), r = await run("elevenlabs", "announce", { title: "Intro to APIs", room: "Room B", at: "2:00 PM" }, ctx({ ELEVENLABS_API_KEY: "k" }, f));
  assert.match(r.data.audio, /^data:audio\/mpeg;base64,/); assert.match(r.data.text, /Intro to APIs has moved to Room B at 2:00 PM/);
  assert.strictEqual(f.calls[0].opt.headers["xi-api-key"], "k");
  assert.ok(E.sentence("One. " + "x".repeat(700), 600).length <= 600);
  assert.strictEqual((await run("elevenlabs", "speak", { text: "hi" }, ctx({ ELEVENLABS_API_KEY: "k" }, fake(res(429, {}))))).reason, "rate_limit");
  assert.strictEqual((await run("elevenlabs", "speak", { text: "  " }, ctx({ ELEVENLABS_API_KEY: "k" }, fake()))).reason, "bad_input");
});

function fakeAtlas() {
  const cols = {};
  const col = (n) => { const m = cols[n] = cols[n] || new Map(); return {
    async findOneAndUpdate(q, u, o) { const d = m.get(q._id); if (d ? d.version !== q.version : !o.upsert) return null; const n2 = Object.assign({ _id: q._id, version: 0 }, d, u.$set); n2.version += u.$inc.version; m.set(q._id, n2); return n2; },
    async findOne(q) { return m.get(q._id) || null; },
    async updateOne(q, u) { if (m.has(q._id)) return { upsertedCount: 0 }; m.set(q._id, Object.assign({ _id: q._id }, u.$setOnInsert)); return { upsertedCount: 1 }; },
    async countDocuments(q) { return [...m.values()].filter((d) => d.eventId === q.eventId).length; },
  }; };
  return { collection: col };
}
test("MongoDB Atlas: a stale save never overwrites; a double check-in counts once", async () => {
  const c = ctx({}, fake(), { mongo: fakeAtlas() });
  const a = await run("mongodb", "save", { eventId: "e", baseVersion: 0, record: { n: 1 } }, c); assert.deepStrictEqual([a.data.conflict, a.data.version], [false, 1]);
  const b = await run("mongodb", "save", { eventId: "e", baseVersion: 0, record: { n: 2 } }, c); assert.deepStrictEqual([b.data.conflict, b.data.version], [true, 1]);
  assert.strictEqual((await run("mongodb", "load", { eventId: "e" }, c)).data.record.n, 1);
  const x = await run("mongodb", "checkin", { eventId: "e", personId: "h1" }, c), y = await run("mongodb", "checkin", { eventId: "e", personId: "h1" }, c);
  assert.deepStrictEqual([x.data.first, y.data.first, y.data.total], [true, false, 1]);
  assert.strictEqual((await run("mongodb", "save", { eventId: "e", record: null }, c)).reason, "bad_input");
});

test("Tiger Data: buckets and kinds are checked; check-ins use the insert-once query; pace estimates hours left", async () => {
  const seen = [], pg = { query: async (sql, args) => { seen.push(sql); if (/time_bucket\('1 hour'/.test(sql)) return { rows: [{ t: "2026-12-16T14:00:00Z", n: 6 }, { t: "2026-12-16T15:00:00Z", n: 4 }] }; if (/time_bucket/.test(sql)) return { rows: [{ t: "2026-12-16T09:00:00Z", n: 12 }] }; return { rowCount: 1 }; } }, c = ctx({}, fake(), { pg });
  assert.strictEqual((await run("tigerdata", "arrivals", { eventId: "e", bucket: "2m" }, c)).reason, "bad_input");
  assert.deepStrictEqual((await run("tigerdata", "arrivals", { eventId: "e" }, c)).data, [{ t: "2026-12-16T09:00:00.000Z", n: 12 }]);
  assert.strictEqual((await run("tigerdata", "log", { eventId: "e", kind: "dance", key: "h1" }, c)).reason, "bad_input");
  await run("tigerdata", "log", { eventId: "e", kind: "checkin", key: "h1" }, c); assert.match(seen[seen.length - 1], /WHERE NOT EXISTS/);
  assert.deepStrictEqual((await run("tigerdata", "pace", { eventId: "e", needed: 30 }, c)).data.hoursLeft, 5);
});

test("Vultr webhooks: https only, no private addresses, signed, one retry on a 500", async () => {
  assert.strictEqual((await run("vultr", "webhook", { url: "http://example.com", event: "checkin.count" }, ctx({ WEBHOOK_SECRET: "s" }, fake()))).reason, "bad_input");
  assert.strictEqual((await run("vultr", "webhook", { url: "https://192.168.1.5/x", event: "checkin.count" }, ctx({ WEBHOOK_SECRET: "s" }, fake()))).reason, "bad_input");
  const f = fake(res(500, {}), res(200, {})), r = await run("vultr", "webhook", { url: "https://example.com/h", event: "checkin.count", eventId: "e" }, ctx({ WEBHOOK_SECRET: "s" }, f));
  assert.deepStrictEqual([r.data.delivered, r.data.tries], [true, 2]);
  const h = f.calls[0].opt.headers["ducky-signature"], [ts, v1] = h.split(",").map((x) => x.split("=")[1]);
  assert.strictEqual(v1, crypto.createHmac("sha256", "s").update(ts + "." + f.calls[0].opt.body).digest("hex"));
  const hl = await run("vultr", "health", {}, ctx({ VULTR_API_KEY: "v" }, fake(res(200, { instances: [{ label: "ducky", region: "atl", status: "active", power_status: "running" }] }))));
  assert.deepStrictEqual(hl.data.instances[0], { label: "ducky", region: "atl", status: "active", power: "running" });
});

test("Solana: signs a devnet memo with no personal data, refuses mainnet, reads a badge back", async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const seed = privateKey.export({ format: "der", type: "pkcs8" }).subarray(16), pub = publicKey.export({ format: "der", type: "spki" }).subarray(12), secret = S.b58enc(Buffer.concat([seed, pub]));
  const f = fake(res(200, { result: { value: { blockhash: S.b58enc(Buffer.alloc(32, 9)) } } }), res(200, { result: "5igSig" }));
  const r = await run("solana", "badge", { eventId: "e", awardId: "c_overall", projectId: "p1" }, ctx({ SOLANA_DEVNET_SECRET: secret }, f));
  assert.strictEqual(r.data.signature, "5igSig"); assert.match(r.data.explorer, /cluster=devnet/);
  const wire = Buffer.from(JSON.parse(f.calls[1].opt.body).params[0], "base64"), sig = wire.subarray(1, 65), msg = wire.subarray(65);
  assert.ok(crypto.verify(null, msg, publicKey, sig)); assert.match(msg.toString(), /ducky-badge v1 event=e award=c_overall project=p1$/);
  assert.strictEqual((await run("solana", "badge", { eventId: "e", awardId: "a", projectId: "p" }, ctx({ SOLANA_DEVNET_SECRET: secret, SOLANA_RPC: "https://api.mainnet-beta.solana.com" }, fake()))).reason, "bad_config");
  assert.strictEqual((await run("solana", "badge", { eventId: "me@x.com", awardId: "a", projectId: "p" }, ctx({ SOLANA_DEVNET_SECRET: secret }, fake(res(200, { result: { value: { blockhash: S.b58enc(Buffer.alloc(32, 1)) } } }))))).reason, "bad_input");
  const v = await run("solana", "verify", { signature: "5igSig" }, ctx({}, fake(res(200, { result: { slot: 7, meta: { err: null, logMessages: ['Program log: Memo (len 40): "ducky-badge v1 event=e award=a project=p"'] } } }))));
  assert.deepStrictEqual([v.data.found, v.data.ok, v.data.memo], [true, true, "ducky-badge v1 event=e award=a project=p"]);
  const low = await run("solana", "balance", {}, ctx({ SOLANA_DEVNET_SECRET: secret }, fake(res(200, { error: { message: "Attempt to debit an account but found no record of a prior credit." } }))));
  assert.strictEqual(low.reason, "no_funds");
});

test("DEV saves an unpublished draft with at most 4 clean tags; a 422 says what to fix", async () => {
  const f = fake(res(201, { id: 1, url: "https://dev.to/x/draft" }));
  const r = await run("dev", "draft", { title: "I built it", body: "Hello", tags: ["Hack-athon", "MLH", "a", "b", "c"] }, ctx({ DEV_API_KEY: "d" }, f));
  const art = JSON.parse(f.calls[0].opt.body).article;
  assert.deepStrictEqual([art.published, art.tags, r.data.published], [false, ["hackathon", "mlh", "a", "b"], false]);
  assert.strictEqual(f.calls[0].opt.headers["api-key"], "d");
  assert.match((await run("dev", "draft", { title: "t", body: "b" }, ctx({ DEV_API_KEY: "d" }, fake(res(422, {}))))).msg, /title and tags/);
});

test("DevRelay: creates the GitHub release DevRelay watches, as a draft by default, never twice", async () => {
  const env = { GITHUB_TOKEN: "g", DEVRELAY_REPO: "team/tidetable" };
  assert.strictEqual((await run("devrelay", "release", { tag: "1.0", name: "n", body: "b" }, ctx(env, fake()))).reason, "bad_input");
  const f = fake(res(404, {}), res(201, { html_url: "https://github.com/team/tidetable/releases/v1.0.0", draft: true }));
  const r = await run("devrelay", "release", { tag: "v1.0.0", name: "TideTable v1.0.0", body: "## v1.0.0" }, ctx(env, f));
  assert.deepStrictEqual([r.data.created, r.data.draft, JSON.parse(f.calls[1].opt.body).draft], [true, true, true]);
  const again = await run("devrelay", "release", { tag: "v1.0.0", name: "n", body: "b" }, ctx(env, fake(res(200, { html_url: "u" }))));
  assert.strictEqual(again.data.created, false);
});
