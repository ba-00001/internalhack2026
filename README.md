# OrganizerHQ Ducky

One connected hackathon, from the first application to the final report. Five people share one record: organizer, Hackathon Community Manager (HCM), hacker, judge and coach. When one of them acts, everyone else sees it.

It is a simulation built for the [MLH Internal Hackathon 2026](https://www.mlh.com/events/mlh-internal-hackathon-2026). People, teams and scores are made up. Nothing is sent to MLH, and it is not an official MLH page. The name comes from Ducky the Debugger, the MLH mascot.

- **Theme:** Hackathon Resources & Tools. The HCM and coach views also fit Tools for MLHers.
- **New here?** Open the [five minute try-out guide](try/index.html) at `/try/`.

## Try it

It is static HTML with no build step.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # unit tests: rules and every partner connector
node tests/e2e.js            # browser test of the whole event; add event, pages, buttons or edges to run one part
```

Press **Do it for me** in the walkthrough bar to see the whole day in 16 steps, or use the app yourself. **Jump to a moment** skips ahead. A link such as `/?at=12#/judge/visits` opens a fresh sample after step 12.

## Run with real partner keys

All 13 partner integrations are in `connectors/`. Without keys each one falls back to the simulation and says **Simulated**; with keys the same button calls the real API and says **Live**.

```bash
npm install
cp .env.example .env   # fill in the partners you have
npm run partners       # which partners are live, and what each still needs
npm run start:keys     # http://localhost:8080 (Node 20.6+)
```

Requirements, where to get each key, and Vercel or Vultr setup: [docs/setup.md](docs/setup.md). Submission checklist: [docs/submission.md](docs/submission.md).

## What each person can do

| Person | Screens |
| --- | --- |
| Organizer | One application, agenda, rooms, challenges, venue check-in, project review, tables and judges, winners, hardware |
| HCM | Review the application, ask for a change on one field, choose the partner prizes, approve, read the final report |
| Hacker | Register, see table, prizes and borrowed hardware, save a workshop seat, ask for help, submit, draft a DEV post |
| Judge | Walk a set of tables, turn in a top 3, get the next set, rank a small category |
| Visitor | Anyone signed in: read the public event page, prizes and agenda, then register |
| Coach | Read a brief on each team, answer questions, send partner codes, pick MLH prizes, send the report |
| MLH staff | Read every event in the season and the page-by-user access table |

Partner plans: [docs/partners.md](docs/partners.md). What the plan promised but is not launched yet: [docs/not-launched.md](docs/not-launched.md). The full split by user, with what was seen on MLH pages and what is a guess, is in [docs/roles.md](docs/roles.md). **Ducky**, the walking duck at the bottom right, opens a chat with questions picked for whoever you are viewing as, answered from the live record.

## Rules it keeps

- **One check-in.** Signing in, registering and checking in are three separate facts. An organizer checks people in at the venue, once. Ducky only reads it.
- **One set of numbers.** Every page, the API and the report use the same count function. Attendance is final once the report is sent.
- **MLH expo judging.** Based on MLH's [judging plan](https://guide.mlh.com/general-information/judging-and-submissions/judging-plan) and Expo Judging template. Judges get sets of five tables with no repeats. Their top 3 earn 3, 2 and 1 points, and the score is points per visit. The least-visited tables go out first. If a team is missing, another table takes its place.
- **Small categories** go to one judge who sees every entry and knows none of the teams. **MLH partner prizes** go to the coach.
- **People pick winners.** A tie, or any winner who is not in first place, needs a written reason. Ducky never scores or picks.
- **Rooms and tables always match.** A room change after seating seats everyone again. It is refused once a judge has turned in a set.
- **Nothing leaks early.** Projects and winners stay private until the organizer announces them.

## Agenda on your own website

```html
<div data-ducky="agenda" data-event="palmetto-hacks"></div>
<script src="https://internalhackathon2026.vercel.app/embed.js"></script>
```

Views: `agenda`, `challenges`, `projects`, `winners`. The [sample organizer site](site/index.html) uses it. The same data is at `/v1/events/palmetto-hacks/agenda.json`.

In this demo, the live answers come from the simulation in your browser, and the JSON files hold a saved example. A real version needs a server and an MLH data source; [docs/mlh-data-map.md](docs/mlh-data-map.md) maps each part of the record to where MLH keeps it. MLH's public API covers sign-in and the signed-in user's own profile.

## What is simulated

Sign-in, registrations, partner codes, hardware and the API are all local to your browser. Partner features run through `connectors/` when keys are set on the server, and fall back to the simulation otherwise ([connectors/README.md](connectors/README.md)). The app makes no calls to MLH. The DevRelay card on a submitted project builds real-looking launch drafts (X, LinkedIn, CHANGELOG, README) and an approve step, but approving posts nothing.

## Files

| Path | What it is |
| --- | --- |
| `js/store.js` | All rules and the made-up data. No page code |
| `js/app.js` | Screens for the five people |
| `try/` | Try-out guide for demo participants |
| `embed.js`, `site/`, `v1/` | Website embed, sample site, example API files |
| `brand/` | Team Ducky logo, original artwork |
| `tests/` | Rule tests |
| `connectors/`, `api/partners.js` | The 13 partner integrations and the server endpoint that runs them |
| `.env.example` | Every partner setting, with where to get each key |
| `scripts/check-partners.js` | `npm run partners`: which partners are live |
| `docs/setup.md`, `docs/submission.md` | Partner setup guide and submission checklist |
| `prizefit/` | Prize fit advisor built on Gemini Decision 1 (separate Next.js prototype) |
| `demo/` | Narrated walkthrough (`/demo/`), MP4 download, `node demo/record.mjs --video 1` |
| `slides/demo-video.html` | Embeds the continuous event demo MP4 for slide decks |
