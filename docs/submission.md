# Submission checklist

How Team Ducky submits OrganizerHQ Ducky to the MLH Internal Hackathon 2026. MLH hackathons take submissions on the event's Devpost page and judge them with the [MLH judging plan](https://guide.mlh.com/general-information/judging-and-submissions/judging-plan). Check the event page for the exact deadline and the fields it asks for; this list covers the usual ones.

## What judges get

| Item | Where | Status |
|---|---|---|
| Live demo | https://internalhackathon2026.vercel.app (try-out guide at `/try/`) | Live |
| Code repo | https://github.com/ba-00001/internalhack2026 | Private. Share it with the judges (Settings → Collaborators, read access) or attach a zip of the code if the form asks |
| Demo video 1, the event (2 min or less) | recorded from `demo/cursor-prompt.md` with `demo/voice-over-video-1.txt` | To record |
| Demo video 2, partner tech (1:40 or less) | same prompt, `demo/voice-over-video-2.txt` | To record |
| Pitch deck | Drive: "Team Ducky - MLH Internal Hackathon pitch (final, all partners)" | Done |
| Tech design slide | `slides/tech-design.png` | Done |
| Partner setup | [`docs/setup.md`](setup.md) and [`.env.example`](../.env.example) | Done |

MLH events usually ask for one demo video of 3 minutes or less. If only one video is allowed, upload video 1 and link video 2 in the write-up.

## Write-up fields

- **Name and tagline:** OrganizerHQ Ducky. One connected hackathon, from the first application to the final report.
- **What it does / how we built it:** README intro, the 13-partner table in `connectors/README.md`, and the Entire `story` op output ("How we built it with agents").
- **Built with:** HTML, JavaScript, Node.js, Vercel, plus the partners below.
- **Note for judges, paste as is:**
  > We had no partner credits during the hackathon, so the live demo runs every partner on its fallback and labels it Simulated. The real integration for each partner is in `connectors/` and is covered by tests. Add the keys from `.env.example` and the same buttons call the real APIs and show Live. See `docs/setup.md`.

## Prize tracks to opt into

Only opt into a track whose requirement the project meets (see `connectors/README.md`, column "Challenge asks").

- [ ] Best use of Gemini API
- [ ] Best use of ElevenLabs
- [ ] Best use of Snowflake API (Cortex)
- [ ] Grok Bot (SpaceXSI): built with Cursor, Grok triage and digest
- [ ] Best use of MongoDB Atlas
- [ ] Best use of Tiger Data
- [ ] Best use of Vultr
- [ ] Best domain name from GoDaddy Registry (needs a registered domain)
- [ ] Best .Tech domain (needs a registered .tech name, free via get.tech/mlh)
- [ ] Best use of Solana
- [ ] DEV: publish the project post on DEV
- [ ] Best DevRelay usage or feedback
- [ ] Entire: share the agent sessions in the write-up

## Before you press Submit

- [ ] Repo stays private: judges added as read-only collaborators, or a code zip attached
- [ ] `npm test` and `npm run e2e` pass on main
- [ ] Live site loads, Partner tech shows all 13 partners
- [ ] Videos uploaded (YouTube or Vimeo, public or unlisted) and links pasted
- [ ] Every team member added on Devpost
- [ ] No keys, emails or real personal data in the repo, slides or videos
