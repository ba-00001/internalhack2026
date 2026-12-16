# Partners: what each one would do with credits

OrganizerHQ Ducky runs on made-up data in the browser, with no keys. This page says how each partner on the pitch's slide 3 would plug into the shared record if the project had credits. "Today" says what is in the repo now, so nothing here claims a live integration that doesn't exist.

## MLH partner tech

The connector code for each partner is now in `connectors/`, with today's simulation as the fallback. See [connectors/README.md](../connectors/README.md) for what each challenge asks, the features that use it, and the edge cases. The table below is the original plan.

| Partner | With credits, it would | Today |
|---|---|---|
| **Gemini API** | Rank the prizes a project fits (PrizeFit's "Gemini Decision 1"). Draft Ducky's answers from the event record for a coach to approve. | PrizeFit has the Gemini call with a fallback score, not tested live. Ducky's answers are rules in `js/store.js`. |
| **ElevenLabs** | Read Ducky's answers aloud on the venue screen. Voice agenda changes ("Find a team and snacks moved to Room B"). Narrate the 2-minute demo in place of the browser voice. | Not connected. The demo video prompt uses the browser's own voice. |
| **MongoDB Atlas** | Store the shared record (application, people, sessions, projects, scores, loans) as one document per event, so every role and device sees the same data. | The record lives in the browser (localStorage). |
| **Tiger Data** | Keep time series of check-ins, seat signups, hardware loans and judge visits, for live charts and the HCM's post-event numbers. | Counts are computed from the in-browser record. |
| **Vultr** | Host the API and webhooks (`/v1/events/<slug>/...`) close to the event's region, so organizer websites and Google Sheets can sync. | `v1/` serves static JSON on Vercel. No webhooks. |
| **Grok Bot (SpaceXSI)** | A Grok Bot sorts help requests by partner and urgency for the coach, and writes an hourly update for hackers. The app is built with Cursor, the other half of the SpaceXSI raffle. | Connector in `connectors/grok.js`, simulated without a key. |
| **GoDaddy Registry** | Find a free domain for a project on GoDaddy Registry endings, then point www at the demo. | Connector in `connectors/godaddy.js`. It never buys a domain. |
| **Snowflake** | Cortex writes a short judges' recap of each project and scores hacker feedback, so the organizer fixes problems during the event. | Connector in `connectors/snowflake.js`. |
| **.Tech Domains (Radix)** | Find a free .tech name for each project (no key) and get the DNS record that points it at the demo. Overlaps with GoDaddy Registry on purpose: one list of names, two registries. | Connector in `connectors/dottech.js`. It never registers. |
| **Entire** | Show judges the agent sessions behind a project, saved with Entire, and add them to the DEV write-up. | Connector in `connectors/entire.js`, reads the repo's checkpoint branch. |
| **Solana (devnet)** | Mint a winner badge or proof of participation after the organizer announces, which a hacker can show on their profile. | Not connected. Solana is a partner challenge in the sample data only. |
| **DEV** | Publish a hacker's project post straight to DEV, the "Easier project sharing" idea. | The app downloads a prefilled DEV draft (front matter and text). The hacker posts it by hand. |

How the credits would be used:

- **Gemini and ElevenLabs:** per-request credits, for each Ducky answer and each voice line.
- **MongoDB Atlas, Tiger Data and Vultr:** one small cluster or instance per pilot event.
- **Solana:** devnet only, so no real tokens.

## Built with

| Tool | What it did |
|---|---|
| **Cursor** | PrizeFit, the companion prototype, and the demo page prompt. |
| **Vercel** | Hosting and a preview link for every pull request. |
| **GitHub** | Pull requests and checks. |

## DevRelay

[DevRelay](https://devrelay.so) is an AI DevRel tool. It watches a GitHub repo, waits for a release, drafts the X and LinkedIn posts, CHANGELOG entry and docs update, and publishes only what you approve. It also has an MCP server, so you can draft and approve from Cursor.

**In the app today:** once a hacker submits, the project page shows **Announce it with DevRelay**. The submission counts as the `v1.0.0` release. Ducky builds four drafts from the project's name, pitch, stack, challenges, repo and demo link. Each draft has Copy and Approve. Approving is saved, and the card says plainly that nothing is posted. See `devrelayDrafts` and `approveDraft` in `js/store.js`.

**With credits it would:** connect DevRelay to this repo so every merged release drafts our own posts, and let each hacker connect their repo so Approve really publishes. Feedback from using it goes in the DevRelay category on Devpost.

DevRelay's logo on the slides is its own (the green `>_` square from devrelay.so), not GitHub's. Google's favicon service has no icon for it, so the slide scripts carry it inline.

## Slide 3 lineup

`slides/slide3-lineup.gs` adds these logos in one small row to slide 3. It also adds this table, in short form, to the speaker notes. See the comment at the top of the file for how to run it.

## Tech design slide

![Tech design](../slides/tech-design.png)

`slides/tech-design.gs` adds this as an editable slide right after slide 3. Open the deck, go to Extensions > Apps Script, paste the file and run `addTechDesignSlide`. Running it again rebuilds the slide, and `removeTechDesignSlide` takes it out. `node slides/render.js` redraws the PNG from the same layout.
