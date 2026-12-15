# PrizeFit

**Partner prize fit advisor** for [MLH Internal Hackathon 2026](https://www.mlh.com/events/mlh-internal-hackathon-2026).

This is **not** a rebuild of OHQ Challenges. PrizeFit uses **Gemini Decision 1** to rank which event and partner prizes a project should chase, then lets coaches review locked fit reports.

Repo: https://github.com/ba-00001/internalhack2026

## What you do

1. Open **Run fit** and describe the project.
2. Select prize tracks.
3. **Save draft report**, optionally attest Presage / Solana.
4. **Run fit & lock** — Decisions returns ranked scores; coach desk can review.

UI follows [MLH Pallet](https://pallet.mlh.io/) + mlh.com event styling (navy hero, yellow CTA, near-white body).

## Themes

1. **MyMLH & Core** — signed-in identity + roster-shaped signals when locking reports.
2. **Tools for MLHers** — coach desk for locked fits and trust signals.
3. **Hackathon Resources** — prize catalog + Decisions ranking mid-build.

## Hybrid local + cloud

| Layer | Local | Cloud |
| --- | --- | --- |
| App | `npm run dev` | Cursor publish-app / Cloudflare |
| Database | PGlite in `.pglite/` | Postgres via `DATABASE_URL` |
| Decisions | Heuristic fallback | `GEMINI_API_KEY` → Decision 1, else Jev |
| Presage | Local vitals presets | Fail-closed without real session |
| Solana | Local attest | Real ed25519 SIWS verify |

## Quick start

```bash
npm install
npm run dev
```

## Environment

See **[docs/FREE_KEYS.md](docs/FREE_KEYS.md)**. Prefer Cursor App Secrets for the published app.

- `GEMINI_API_KEY` — Gemini Decision 1 (bound for this project)
- `DO_MODEL_ACCESS_KEY` — optional Jev fallback
- `PRESAGE_API_KEY` — optional Presage SmartSpectra
- `DATABASE_URL` — set automatically when published with `cursor-app.json`
