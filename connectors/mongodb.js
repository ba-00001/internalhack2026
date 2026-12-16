// MongoDB Atlas (Best Use of MongoDB Atlas: the project must use Atlas). Docs: https://www.mongodb.com/docs/drivers/node/current/
// One document per event holds the shared record, so every role and device sees the same data.
// 1. save: write the record only if nobody saved a newer one (optimistic version check). On a conflict, nothing is overwritten.
// 2. load: open the record on a new device.
// 3. checkin: one document per person per event, so a double scan or two desks at once count once.
const { need, ConnectorError, text } = require("./http");
let cached = null;
async function db(env, ctx) {
  if (ctx.mongo) return ctx.mongo;
  need(env, ["MONGODB_URI"]);
  let MongoClient; try { ({ MongoClient } = require("mongodb")); } catch (e) { throw new ConnectorError("not_installed", "Run npm install mongodb"); }
  if (!cached) cached = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 6000, appName: "ducky" }).connect().catch((e) => { cached = null; throw new ConnectorError("network", /whitelist|IP/i.test(e.message) ? "This server's IP is not on the Atlas access list" : "Could not reach Atlas"); });
  return (await cached).db(env.MONGODB_DB || "ducky");
}
module.exports = {
  id: "mongodb", env: ["MONGODB_URI"],
  ops: {
    async save(input, ctx) {
      const d = await db(ctx.env, ctx), id = text(input.eventId, 80, "eventId"), base = Number(input.baseVersion) || 0;
      if (!input.record || typeof input.record !== "object") throw new ConnectorError("bad_input", "No record to save");
      if (JSON.stringify(input.record).length > 4e6) throw new ConnectorError("too_big", "Record is over 4 MB");
      const now = new Date();
      const r = await d.collection("events").findOneAndUpdate({ _id: id, version: base }, { $set: { record: input.record, savedAt: now }, $inc: { version: 1 } }, { returnDocument: "after", upsert: base === 0 }).catch((e) => { if (e.code === 11000) return null; throw e; });
      const doc = r && (r.value !== undefined ? r.value : r);
      if (!doc) { const cur = await d.collection("events").findOne({ _id: id }, { projection: { version: 1, savedAt: 1 } }); return { conflict: true, version: cur ? cur.version : 0, savedAt: cur && cur.savedAt }; }
      return { conflict: false, version: doc.version, savedAt: doc.savedAt };
    },
    async load(input, ctx) {
      const d = await db(ctx.env, ctx), doc = await d.collection("events").findOne({ _id: text(input.eventId, 80, "eventId") });
      return doc ? { found: true, version: doc.version, savedAt: doc.savedAt, record: doc.record } : { found: false };
    },
    async checkin(input, ctx) {
      const d = await db(ctx.env, ctx), ev = text(input.eventId, 80, "eventId"), who = text(input.personId, 80, "personId");
      const r = await d.collection("checkins").updateOne({ _id: ev + ":" + who }, { $setOnInsert: { eventId: ev, personId: who, at: new Date(input.at || Date.now()), by: input.by || null } }, { upsert: true });
      const doc = await d.collection("checkins").findOne({ _id: ev + ":" + who });
      return { first: r.upsertedCount === 1, at: doc.at, total: await d.collection("checkins").countDocuments({ eventId: ev }) };
    },
  },
};
