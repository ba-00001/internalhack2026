# Changelog

DevRelay reads this file and the GitHub releases to draft launch posts.

## Unreleased

### Added
- `mlhTables()` exports the event record as the mock contract suggested by MLH's internal-tools assistant (events, registrations, projects, prizes, surveys, challenge entries), with a fixture (`npm run fixture`) and a test that no names or emails leave the record.
- `.env.example` with every partner setting and where to get each key; `npm run partners` shows which partners are live; `npm start` and `npm run start:keys` run the app locally.
- `docs/setup.md`: requirements, the automatic fallback, local and Vercel/Vultr setup. `docs/submission.md`: submission checklist and prize tracks.
- Snowflake (Cortex judges' recap, feedback mood) and .Tech Domains (free .tech names with no key, DNS record for the demo).
- Three more partner challenges, each with features, a connector and a simulated fallback: Grok Bot for SpaceXSI (help desk triage, hourly digest), GoDaddy Registry (find an event domain, point it at the site) and Entire (show the agent sessions behind a project).
- Announce it with DevRelay: four launch drafts (X, LinkedIn, CHANGELOG, README) on a submitted project, each with Copy and Approve. Simulated: nothing is posted.
- Browser test of a full event day: `node tests/e2e.js`.
- Check-in search says when nobody matches, instead of showing an empty table.
- Ducky walks forward, flaps, hops and says "Quack quack!".

## 1.1.0

### Added
- Partner integration plan (`docs/partners.md`), the not-launched list (`docs/not-launched.md`) and the slide 3 logo lineup script.

## 1.0.0

### Added
- OrganizerHQ Ducky: a day at a simulated MLH hackathon by role, with Ducky the chat helper.
