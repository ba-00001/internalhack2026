# Partners: what each one would do with credits

OrganizerHQ Ducky runs on made-up data in the browser, with no keys. This page says how each partner on the pitch's slide 3 would plug into the shared record if the project had credits. "Today" says what is in the repo now, so nothing here claims a live integration that doesn't exist.

## MLH partner tech

| Partner | With credits, it would | Today |
|---|---|---|
| **Gemini API** | Rank the prizes a project fits (PrizeFit's "Gemini Decision 1"). Draft Ducky's answers from the event record for a coach to approve. | PrizeFit has the Gemini call with a fallback score, not tested live. Ducky's answers are rules in `js/store.js`. |
| **ElevenLabs** | Read Ducky's answers aloud on the venue screen. Voice agenda changes ("Find a team and snacks moved to Room B"). Narrate the 2-minute demo in place of the browser voice. | Not connected. The demo video prompt uses the browser's own voice. |
| **MongoDB Atlas** | Store the shared record (application, people, sessions, projects, scores, loans) as one document per event, so every role and device sees the same data. | The record lives in the browser (localStorage). |
| **Tiger Data** | Keep time series of check-ins, seat signups, hardware loans and judge visits, for live charts and the HCM's post-event numbers. | Counts are computed from the in-browser record. |
| **Vultr** | Host the API and webhooks (`/v1/events/<slug>/...`) close to the event's region, so organizer websites and Google Sheets can sync. | `v1/` serves static JSON on Vercel. No webhooks. |
| **Solana (devnet)** | Mint a winner badge or proof of participation after the organizer announces, which a hacker can show on their profile. | Not connected. Solana is a partner challenge in the sample data only. |
| **DEV** | Publish a hacker's project post straight to DEV, the "Easier project sharing" idea. | The app downloads a prefilled DEV draft (front matter and text). The hacker posts it by hand. |

How the credits would be used:

- **Gemini and ElevenLabs:** per-request credits, for each Ducky answer and each voice line.
- **MongoDB Atlas, Tiger Data and Vultr:** one small cluster or instance per pilot event.
- **Solana:** devnet only, so no real tokens.

## Built with

| Tool | What it did |
|---|---|
| **Claude** | Code, tests, docs and Ducky's answers, in Claude Code sessions with one pull request per change. |
| **Cursor** | PrizeFit, the companion prototype, and the demo page prompt. |
| **Vercel** | Hosting and a preview link for every pull request. |
| **GitHub** | Pull requests and checks. |

DevRelay (the submission and product-feedback channel on slide 3) has no logo in the lineup, because we did not confirm which logo to use.

## Slide 3 lineup

`slides/slide3-lineup.gs` adds these logos in one small row to slide 3. It also adds this table, in short form, to the speaker notes. See the comment at the top of the file for how to run it.
