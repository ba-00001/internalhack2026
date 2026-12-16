# Run Ducky with real partner keys

Ducky ships with the code for all 13 partner integrations in `connectors/`. During the hackathon we had no partner credits, so the public demo runs every partner on its **fallback**: the same feature, computed in the browser and labeled **Simulated**. The live code path is complete and tested against fakes. Add a partner's key and that partner switches to **Live**, with no code change.

## How the fallback works

```
Try button ──> POST /api/partners {p, op, input}
                 │
                 ├─ settings present ──> connectors/<partner>.js ──> real partner API ──> "Live"
                 │
                 └─ no server, no key, no write token, quota hit, or any error
                        ──> Ducky.offline() in js/store.js, same answer shape ──> "Simulated" + the reason
```

- `connectors/index.js` checks each partner's required settings (`env` in each connector file). Missing ones are listed by `GET /api/partners` (names only, never values).
- A partner error (401, 429, bad JSON, timeout) never breaks the page. The result box shows **Simulated** and why, for example `no key: GEMINI_API_KEY` or `rate_limit`.
- Writes (anything that spends credits or posts) also need `PARTNER_API_TOKEN`, so the public demo can't spend anyone's credits.

## Requirements

| What | Version / cost | Why |
|---|---|---|
| Node.js | 18+ (20.6+ for `npm run start:keys`) | Server, connectors, tests |
| npm packages | `mongodb` ^6.10, `pg` ^8.13 (`npm install`) | Atlas and Tiger Data drivers. Every other partner uses plain `fetch` |
| Python 3 (optional) | any | `python3 -m http.server` for the static demo only |
| Chromium + Playwright (optional) | preinstalled in most CI | `npm run e2e` browser test |

Per partner (all optional, each one independent):

| Partner | Account you need | Cost to test | Settings |
|---|---|---|---|
| Gemini API | Google AI Studio | Free tier | `GEMINI_API_KEY` |
| ElevenLabs | elevenlabs.io | Free tier | `ELEVENLABS_API_KEY` |
| Grok Bot (SpaceXSI) | console.x.ai | Paid credits | `XAI_API_KEY` |
| Snowflake | Snowflake trial account with Cortex | 30-day trial | `SNOWFLAKE_ACCOUNT`, `SNOWFLAKE_PAT` |
| MongoDB Atlas | Atlas M0 cluster | Free | `MONGODB_URI` |
| Tiger Data | Tiger Cloud service | Free trial | `TIGER_DATABASE_URL` |
| Vultr | Vultr account | Paid instance | `VULTR_API_KEY`, `WEBHOOK_SECRET` |
| GoDaddy Registry | GoDaddy developer key | Free (OTE test env) | `GODADDY_API_KEY`, `GODADDY_API_SECRET` |
| .Tech Domains | none | Free | none |
| Solana devnet | a devnet-only wallet | Free (airdrop) | `SOLANA_DEVNET_SECRET` |
| DEV | dev.to account | Free | `DEV_API_KEY` |
| DevRelay | GitHub token on the repo | Free | `GITHUB_TOKEN`, `DEVRELAY_REPO` |
| Entire | GitHub token, Entire CLI enabled on the repo | Free | `GITHUB_TOKEN` |

Where to get each key, and the optional settings, are written next to each line in [`.env.example`](../.env.example). The features, edge cases and API docs per partner are in [`connectors/README.md`](../connectors/README.md).

## Run locally with keys

```bash
npm install
cp .env.example .env          # then fill in the partners you have
npm run partners              # shows LIVE or SIMULATED per partner, and what is missing
npm run start:keys            # http://localhost:8080 with your keys
```

Without a `.env`, `npm start` runs the same app with every partner simulated.

Then open `http://localhost:8080/?at=10#/coach/tech` (Partner tech), paste your `PARTNER_API_TOKEN` if you want to try writes, and press **Try** on each partner. Each result says **Live** or **Simulated**.

Tiger Data only: press **Try** on its `setup` op once (or run the `SETUP` SQL in `connectors/tigerdata.js`) to create the hypertable.

## Deploy with keys

- **Vercel:** Project → Settings → Environment Variables. Add the same names as `.env.example`, then redeploy. `api/partners.js` is the serverless function.
- **Vultr:** follow [`deploy/vultr/README.md`](../deploy/vultr/README.md). `docker run --env-file .env ...` passes the same file.

## Check the code without keys

```bash
npm test          # every connector against a fake fetch, fake Atlas and fake Postgres, failure paths included
npm run e2e       # real browser, no keys: every partner feature must fall back cleanly
```

The request shapes follow each partner's official API docs, linked at the top of each connector file. They were not run against the live APIs from this repo, because we had no credits.
