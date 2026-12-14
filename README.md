# Seasonal OHQ

Hack Day–style **OrganizerHQ Challenges** for seasonal hackathons.

Built for [MLH Internal Hackathon 2026](https://www.mlh.com/events/mlh-internal-hackathon-2026): clear **DRAFT vs SUBMITTED** status (no more Devpost “I thought I submitted” confusion), roster validation, **Presage** human/liveness anti-bot checks, optional **Solana SIWS** easy login, and **Gemini Decision 1 / Jev** gating.

Repo: https://github.com/ba-00001/internalhack2026

## Themes covered

1. **MyMLH & Core** — roster/check-in validation with Core-shaped sample data (public-API-first path).
2. **Tools for MLHers** — organizer console for drafts, submissions, trust signals.
3. **Hackathon Resources** — Challenges page with partner + custom organizer tracks.

## Hybrid local + cloud

| Layer | Local (`RUNTIME_MODE=local`) | Cloud |
| --- | --- | --- |
| App | `next dev` on your machine | Cursor publish-app / Cloudflare Workers URL |
| Database | PGlite in `.pglite/` | Postgres via `DATABASE_URL` (`cursor-app.json`) |
| Decisions | Heuristic mock | `GEMINI_API_KEY` → Gemini Decision 1, else `DO_MODEL_ACCESS_KEY` → Jev |
| Presage | Client vitals presets (human/bot/spoof) | Same + `PRESAGE_API_KEY` marks cloud mode |
| Solana | Demo SIWS nonce + signature | Same flow; wire Phantom `signIn` next |
| Demo URL | localhost | Cloudflare Workers / Pages (canonical for judges) |

## Quick start (local)

```bash
npm install
npm run dev
```

Open the app, go to **Submit**:

1. Use roster email `brian@mlh.io`
2. **Simulate human** (Presage)
3. Optional **Demo SIWS bind** (Solana)
4. **Save draft** → status stays DRAFT
5. **Submit project** → status becomes SUBMITTED (or stays draft with a clear blocker)

## Scripts

- `npm run dev` — local hybrid with PGlite
- `npm run build` / `npm start` — production build
- `npm run lint` — ESLint

## Environment (optional cloud partners)

Copy `.env.example` to `.env.local` for machine-local runs. For the published app, bind secrets in Cursor App Secrets — do not paste keys into chat.

See **[docs/FREE_KEYS.md](docs/FREE_KEYS.md)** for free claim steps (Gemini Decision 1, Cloudflare, DigitalOcean, Presage, MyMLH).

- `RUNTIME_MODE=local|cloud`
- `GEMINI_API_KEY` — Gemini Decision 1 (prefer this over Gemma)
- `DO_MODEL_ACCESS_KEY` — Jev on DigitalOcean Inference
- `PRESAGE_API_KEY` — Presage SmartSpectra
- `DATABASE_URL` — set automatically when published with `cursor-app.json`
- Cloudflare account vars for Workers deploy (see `cloudflare/`)

## Cloudflare

Canonical live demo target is Cloudflare (Workers + Workers AI). See `cloudflare/README.md` for the edge stub and deploy notes.

## MLH submission notes

- **technologies**: Next.js, TypeScript, Tailwind, shadcn/ui, PGlite/Postgres, Gemini Decision 1, Jev, Presage, Solana SIWS, Cloudflare Workers
- **ai_tools**: Cursor Cloud Agent + the model running this harness (project-called APIs belong under technologies)
- Prize tracks: Overall, Best Decisions Model Usage, Best Use of an MLH Partner, Crowd Favorite, Best DevRelay Usage
