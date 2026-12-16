# Partner connectors

One file per MLH partner. Each calls the real product when its settings are present on the server. Otherwise the app keeps working on its simulation (`Ducky.offline` in `js/store.js`) and labels the result **Simulated**.

```
browser (js/connect.js) ──POST /api/partners {p, op, input}──> api/partners.js ──> connectors/<partner>.js ──> partner API
        │                                                            │
        └── no server, no keys, locked, or an error ─────────────────┴──> Ducky.offline(): same answer shape, labeled Simulated
```

- **Reads** (load, arrivals, pace, verify, balance, health) run with the partner's key alone.
- **Writes** (anything that spends credits or posts somewhere) also need `PARTNER_API_TOKEN`. The organizer pastes it on the Partner tech page, and it stays in that browser tab. Without it the public demo can't spend credits.
- Keys never reach the browser. `GET /api/partners` lists only which settings are missing, never their values.

## What each challenge asks, and what uses it here

| Partner | Challenge asks | Features (op) | Edge cases covered | Settings |
|---|---|---|---|---|
| **Gemini API** | Use Gemini in a way the project couldn't do without | Challenge fit on the Project page (`match`); Ducky drafts for a coach to approve (`draft`) | Plain-text answer instead of JSON → fallback. Made-up challenge ids dropped. Fit clamped 0–100. 429 → fallback. Answers with an email or phone refused. Never ranks teams. | `GEMINI_API_KEY`, optional `GEMINI_MODEL` |
| **ElevenLabs** | Give the project a voice | Ducky **Read aloud** (`speak`); venue announcement of an agenda change (`announce`) | Audio plays only from a click. Quota → browser voice. Text cut at a sentence. Empty text refused. | `ELEVENLABS_API_KEY`, optional `ELEVENLABS_VOICE_ID` |
| **MongoDB Atlas** | Build the hack using Atlas | Shared event record, one document per event (`save`, `load`); check-in that counts once (`checkin`) | A stale save never overwrites (version check). Double scans and two desks count once. IP not on the access list → clear message. Over 4 MB refused. | `MONGODB_URI`, optional `MONGODB_DB` |
| **Tiger Data** | Innovative, impactful, performance-driven use | Arrivals per 15 min with `time_bucket` (`arrivals`); judging pace and hours left (`pace`); event log as a hypertable (`log`) | Retried check-ins count once. Buckets and kinds whitelisted. `timestamptz` throughout. SSL required. | `TIGER_DATABASE_URL` |
| **Vultr** | Run the project on Vultr | The whole app and API on a Vultr instance (`deploy/vultr`); signed organizer webhooks (`webhook`); instances and regions (`health`) | https only, no private addresses. HMAC signature with timestamp. One retry on 5xx or timeout. Listens on 0.0.0.0. | `VULTR_API_KEY`, `WEBHOOK_SECRET` |
| **Solana (devnet)** | Use the network for something that needs it | Winner badge as a devnet memo (`badge`); check a badge (`verify`); fee wallet and airdrop (`balance`) | Mainnet refused. No names or emails on chain. No fee SOL → clear `no_funds`. Signed with Node's ed25519, no packages. | `SOLANA_DEVNET_SECRET` (base58, 64 bytes), optional `SOLANA_RPC` |
| **DEV** | Publish what you built on DEV | **Save to DEV as draft** in the DEV post dialog (`draft`) | Always `published: false`. At most 4 tags, cleaned. Title cut to 128. 422 says what to fix. | `DEV_API_KEY` (the hacker's own) |
| **DevRelay** | Best DevRelay usage or feedback | Launch drafts on a submitted project (in the app); **Ship v1.0.0** creates the GitHub release DevRelay watches (`release`) | Tag must be `v1.2.3`. An existing release isn't duplicated. Draft release unless `DEVRELAY_PUBLISH=1`. | `GITHUB_TOKEN`, `DEVRELAY_REPO` (owner/name) |

Plus `PARTNER_API_TOKEN` for writes.

## Turn one on

1. Add the settings in Vercel (Project → Settings → Environment Variables) or in the Vultr `.env`.
2. Tiger Data only: run the `setup` SQL in `connectors/tigerdata.js` once (it creates the hypertable).
3. Open **Partner tech** as the organizer or coach, paste the event token, and press a **Try** button. The result says **Live** or **Simulated** and why.

## Tests

`node --test tests/connectors.test.js` runs every connector against a fake `fetch`, a fake Atlas and a fake Postgres, including the failure paths. `node tests/e2e.js` serves the app with `deploy/vultr/server.js` and no keys, so every partner feature has to fall back cleanly in a real browser.

Nothing here was run against the live partner APIs from this repo yet: we had no credits. The request shapes follow each partner's API docs linked at the top of each file.
