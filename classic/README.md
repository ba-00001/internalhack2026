# OrganizerHQ Ducky: the season desk

This is the first version of the desk. It still runs at `/classic/`. The connected Hack Day at the repo root is described in the [root README](../README.md). File names below are relative to this folder, except `prizefit/` and `product/`.

The season desk is a rehearsal for every public event on the MLH 2026 schedule. Ducky the Debugger is the mascot. Sample check-in, judging, and the report are not a live roster.

## What is built

OrganizerHQ Ducky is a static desk: `index.html`, `site.css`, and `desk.js`. Mock data lives in `data/events.json`, `data/names.json`, `data/partners.json`, and `data/seed.json`. Vercel serves the repo-root `index.html`.

Sign-in is a role switcher. There is no MLH password. The page stores the rehearsal in `localStorage` under `organizerhq-ducky-v1`. A stored role of `acm` is rewritten to `hcm` on load. The label on the page is HCM.

The visual system follows the MLH sign-in page: graph paper, a white header, Inter, a navy arrow button, an outlined second button, and footer columns. The header wordmark reads OrganizerHQ, with Ducky the Debugger under it. The sign-in card says “Welcome back” and offers the five rehearsal roles.

`data/events.json` is the public 2026 season list the desk opens: campus, high school, diversity, digital, and Global Hack Week. Hack Days stay in OrganizerHQ and are not this list. `data/seed.json` is the sample roster, projects, reviews, workshop seats, hardware ticket, and planning notes. `data/partners.json` labels each adapter. `data/names.json` keeps ten league names; OrganizerHQ Ducky is the one this desk uses.

[PrizeFit](../prizefit/README.md) is an existing Next.js prototype under `prizefit/`. It is not this desk.

## Current flow

Routes are hashes. The header is rebuilt from the role map in `desk.js`. A hash the role cannot open returns to Season with “That page is for another role.” Welcome (`#/welcome`) and Names (`#/names`) stay open for every role. An unknown hash opens Welcome.

- **Hacker:** Season, Events, Workshops, Challenges, Host. Check-in is not a tab. It opens only from a link, and only as Avery Chen’s own line. The roster and emails stay off that page.
- **Judge:** Season, Events, Judging, Host. Judging is the local track only (Organizer tools). There is no Paperweight, no partner track, no roster, and no codes. A judge cannot record Evan’s score.
- **Organizer:** Season, Events, Organizers, Check-in, Challenges, Judging, Hardware. The organizer confirms Lantern on the local track. There are no partner codes and no coach report. Check-in is the scan list, without emails and without the correction buttons.
- **Coach:** Season, Events, Organizers, Check-in, Workshops, Challenges, Judging, Partners, Report, Host. The coach sees emails, records Casey’s correction, issues the simulated benefit, confirms Northline on the partner track, and approves the report.
- **HCM:** Season, Events, Organizers, Check-in, Challenges, Report, Host. HCM reads the coach notes on Report and the shipment follow-up on Organizers. HCM does not issue codes and does not confirm an award. The role is HCM, never ACM.

Coach and organizer can also open the gallery at `#/winners`. Coach and HCM can open System (`#/system`). Coach can open Partner claims (`#/claims`) and the rehearsal checklist (`#/test`). Those pages are not header tabs.

The sample opens on HackDavis 2026. Choosing another season event keeps the same sample operations and says they are ready. The schedule itself is the public list.

The rehearsal, in the order the checks expect:

The season page lists 24 public 2026 season events, not only Hack Days. Filters are All, In-Person, Digital, High School, and Diversity.

Six people are registered: Avery Chen, Jordan Blake, Sam Okonkwo, Riley Patel, Casey Nguyen, and Morgan Ibarra. Casey is not checked in. A coach can save the correction “Casey was at the side entrance.” Import again is a simulated second import. It reports 6 matched, 1 duplicate skipped, and 2 rejected, and the roster is still 6. When the correction is already on the record, the import says it kept Casey Nguyen’s reviewed check-in.

Challenges lists five submitted projects with receipts (Lantern, Docknote, Signaljar, Northline, Paperweight) and the draft Unfinished Map. Unfinished Map has its fit locked and has no receipt, so it stays off the judging board. A fit lock is not a submission. A hacker on Challenges sees only Lantern.

Judging shows the league line: 175 projects, 3 reviews, 4 minutes, 120 minutes, which is 18 judges. The rehearsal uses 2 reviews so the sample can close. The local track is Organizer tools. Lantern is 9 and 7, Docknote is 8 and 8, and Evan Brooks’s score on Signaljar starts blank. Blank is not zero. A coach or an organizer can record that score as 6. Recording it again does not add a review. The three local means are then 8, so the track is tied. A tie needs a written reason. A reason that is alphabetical, or that cites AI, a model, or random, is refused. The sample reason selects Lantern. The organizer confirms Lantern.

The partner track is Best use of Gemini. Northline is 9 and 9. Paperweight is 7 and 7, and it stays incomplete while Casey has no scan, so the partner track cannot close until the correction. After that correction the coach confirms Northline. There is no tie on that track.

The gallery stays private until both awards are saved. “Make the gallery public” then marks submissions public. The coach approves the report. The finished rehearsal is 6 registrations, 5 final projects, 10 reviews, and 2 awards. The coach note on that report is that Gemini questions were about creating the key, not about the model. HCM can read the note and cannot approve it.

On Host, Discord queues a request for a Gemini code and does not post it. The approved draft sends the hacker to the partner desk and never includes a `SIM-` code. The simulated benefit itself is a separate coach action on Partners: one record, `ben_1`, code `SIM-GEMINI-001`. A second click keeps that same record. Slack refuses Casey’s email and will not read the roster there. The desk question “who still needs a scan” answers a coach or HCM and refuses a hacker or a judge.

Reset, next to Sign in, reloads the sample and keeps the selected event. The season schedule stays. If the JSON files fail to load, the page says “The season files did not load.”

## Ideas already in this repo

These are the workflow notes and the product plan that used to live in this file and in `product/README.md`. Each one is marked for the next revision.

### HCM, coach, and organizer coordination — partially built

The original issue is that checklists and email threads hide who owns the next step. The proposed workflow was an organizer meeting where HCM records dates, attendance estimates, tracks, assigned coaches, and logistics. Organizers would use an event code, and each role would get a checklist with owners, deadlines, status, and notes. HCM would add tracking and pickup details. A coach would confirm delivery. Organizers would reserve a time and place for the cocoa machine.

The rehearsal shows two shared notes on Organizers, to the organizer, the coach, and HCM. Cocoa service still has no cleanup owner. The sponsor shipment says the carrier marked it delivered and the room does not have the boxes. Delivered is not ready. Counts of registrations, check-ins, submissions, and awards sit on that page.

Not built yet: event-code sign-in, per-task owners and deadlines, a cocoa booking, coach reassignment, and a preview of reminders before a schedule change is published. The planning-call list (venue access, time zone, attendance cap, shifts, room contacts, receiving hours, demo format, tables, judging window, backup room) is still only this note.

### Registration and check-in — partially built

A registration, a scan, and a project are three different facts. The proposed workflow was to import approved MLH records or CSV, match on event and participant ID, show each status separately, flag duplicates, let coaches search, let organizers see permitted totals, and refuse to let an older CSV silently undo a coach’s correction.

Built in the rehearsal: six registrations, Casey’s missing scan, a coach-only correction with a reason, and a second import that keeps that correction and does not grow the roster. Emails are on the coach’s roster only. A hacker sees one line. A repeat of the score path is separate; the check-in import does not double-count people.

Not built yet: a real CSV or MLH import, last-sync time, walk-in local IDs, a virtual attendance rule, and private handling of two people who share a name. The import button always reports “6 matched, 1 duplicate skipped, 2 rejected.” It does not parse a file.

### Partner resources and promo codes — partially built

Coaches were searching old messages for claim links, restrictions, and redemption errors. The proposed workflow was to show instructions, expiry, and eligibility, issue one code privately, and keep issued, delivered, and redeemed apart.

Built in the rehearsal: one simulated Gemini benefit for Avery, a second click that does not mint another code, and the code visible to the coach only. Discord will not post it. Partners lists every adapter. SpaceXSI is “built with” (Cursor and Grok built this desk). Gemini is a mock and the note says Decision 1 is the intended ranker and this rehearsal does not call it. Presage and Auth0 fail closed. The other names (ElevenLabs, Entire, Solana, Tiger Data, Mastra, Vultr, DigitalOcean, Snowflake, MongoDB Atlas, .Tech, GoDaddy Registry, Commit Fellowship, DEV, DevRelay, MyMLH) are mocks. DevRelay’s note says this page does not submit to MLH.

Not built yet: real claim links, expiry, region rules, redemption, and a private delivery of a live code. The claims page only lists public signup URLs and says not to paste a key into chat. Slack and Outlook are not opened from here.

### Workshops — partially built

Workshop seats were part of the season desk so a full session can show a waitlist. The rehearsal shows Decision model lab at 2 of 2 (Riley Patel, Sam Okonkwo) and Judging table walkthrough at 1 of 8 (Avery Chen). Hacker and coach can open the page. There is no control to take a seat or join a waitlist.

### Challenge discovery and PrizeFit — partially built

Teams were finding a prize after they had finished building. The proposed workflow was a draft, a PrizeFit ranking with reasons and missing evidence, and a locked report for a coach. Fit scores were never supposed to pick winners. A locked report was never a submission.

The desk stores `fitLocked` on Lantern, Northline, and Unfinished Map. Unfinished Map stays a draft with no receipt. Judging ranks by the mean of rubric scores. The event page says a fit score does not submit the project.

PrizeFit remains a separate prototype in `prizefit/`. Its own README describes Gemini Decision 1, a heuristic fallback, PGlite, PostgreSQL, and optional Presage and Solana. Live integrations there still needed testing. This desk does not call Gemini, does not rank prizes, and does not open that app.

Not built yet on this page: a hacker writing a new draft, a labeled checklist when a model is down, a fresh review after a rule change, and an opt-in introduction for someone without a team.

### Discord support — partially built

The proposal was a coach-approved bot in the event channel. The bot would send a sourced draft. The coach could approve one reply, reject it, or answer personally. In the last two cases the bot stays silent. Codes and attendance stay out of the public channel.

Built in the rehearsal: Host queues the Gemini-code question, the coach approves or rejects, an approval posts once, and a rejection stays quiet. The posted line has no `SIM-` code. The channel already says partner codes stay at the desk.

Not built yet: a real Discord connection, a second coach claiming the queue, invalidating a draft when the question is edited, a DM fallback, and a private route for sensitive concerns.

### Hardware lab — partially built

The proposal was ticket 001, an itemized private receipt, a public channel that shows only the ticket number and status, reminders at night, morning, and around the ceremony, and partial returns that stop when the ticket closes. The last device is reserved once. The other borrower waits.

Built in the rehearsal, on the organizer Hardware tab: ticket 001 is open with one board and two cables, checked out to Jordan Blake. Returning the board and one cable leaves one cable out. Returning the last cable closes the ticket and the reminder line stops. Sam Okonkwo can be placed on the waitlist while the board is out.

Not built yet: the private receipt, the public status post, the scheduled reminders, asset IDs, and a quarantine for damaged gear.

### Submission and eligibility — partially built

The proposal connected the MLH portal or OHQ Challenges, separated draft, submitted, and confirmed, and gave the team a receipt. PrizeFit stayed guidance. Uncertain eligibility went to a coach.

Built in the rehearsal: receipt versus “Draft only,” five final projects, and Unfinished Map excluded from judging while its fit flag is locked. A hacker sees their own project. The judge’s project list is not a Challenges tab; judging shows the local board only.

Not built yet: a portal connection, a timeout that looks up an official receipt before retrying, member changes, withdrawals, and any submit action. This page does not submit to MLH.

### Judging, ranking, and winners — partially built

The proposal started from the tracks recorded at the HCM meeting, estimated judge capacity, assigned tables, and applied an approved formula per track. A missing visit must not become zero. Ties go to a written process, not alphabetical order and not a model. Organizers confirm organizer-track winners. Coaches confirm the MLH or partner winners. The gallery waits until both tracks have a winner.

Built in the rehearsal: the local and partner boards, the league capacity line (175 projects, 3 reviews, 4 minutes, 120 minutes, 18 judges), two reviews in the sample, a blank score that can be stored as 6, a three-way tie that demands a written reason, organizer confirmation of Lantern, coach confirmation of Northline, and a gallery that stays private until both awards exist. The product plan’s ranking fixture is this sample. Lantern is 9 and 7, Docknote is 8 and 8, and Signaljar is 10 plus a missing score. After the 6, all three sit at 8. Replaying the 6 does not change the review count. The finished report’s 10 reviews are the five submitted projects with two scores each, the last of them Evan’s 6.

The older capacity illustration in the notes (12 projects, 2 visits, 4 judges, 30 minutes, 5 minutes per visit) is not the line on the page. The [MLH Demos and Judging template](https://docs.google.com/spreadsheets/d/1YZRwvKlN-rNBbLj1qhFWH2WgKu8JTKOEy-KDdngzCP0) was a reference to verify, not a formula this page runs.

Not built yet: table assignment, batches, judge sign-in, a control to mark a conflict and request a replacement (records have a `conflict` flag, and a conflicted review is left out of the mean, but nothing sets the flag), accessibility checks, and a check that results match the spreadsheet template. The rehearsal does not use three reviews. It states that league formula and then uses two.

### Coach report and HCM follow-up — partially built

The proposal prefilled registrations, attendance, submissions, judging coverage, winners, partner issues, and open equipment, then the coach wrote what worked and approved. HCM assigned follow-ups for the next organizer meeting. Later corrections would be a dated revision. Sensitive incident details stayed out of the copy HCM receives.

Built in the rehearsal: the report counts, the coach note, coach approval, and HCM read access to that note plus the shipment line on Organizers. The checklist’s finished report is 6 registrations, 5 final, 10 reviews, and 2 awards. The approve button itself does not wait for those numbers. Reset clears the approval with the rest of the sample.

Not built yet: a structured prompt for surprises and recurring partner questions, a dated revision, a role-filtered CSV, and a separate incident record. The product plan asked for an organizer export that hides coach notes. There is no export.

### Shared records, exports, and MLH sync — partially built

The proposal was one record per event ID, with different slices for organizers, coaches, HCMs, judges, and participants, and a write back to MLH only through an authorized interface.

Built in the rehearsal: one `localStorage` document and the role map that hides tabs, emails, codes, notes, and tracks. A former label of ACM is rewritten to HCM.

Not built yet: downloads, an audit log beyond the flash line, and any sync to MLH. An event code is not a login.

### Lightweight implementation — partially built

The product plan recommended extending PrizeFit (Next.js, PGlite or PostgreSQL, migrations for memberships, entries, reviews, awards, and reports) and also described a static site plus Google Apps Script and private Sheets as an early pilot. It asked for one authoritative source per field and a test of two people saving at once.

What shipped is the static desk. The Apps Script and Sheets pilot is not built. PrizeFit was not extended into this desk. There is no background worker.

### Helping hackers discover MLH — not built yet

The note described four conversations: find a team today, keep building, explore challenges, and help organize. Each one asked for consent before an introduction and pointed at [MLH](https://www.mlh.com/), the [public prize directory](https://www.mlh.com/events/prizes), or the organizer lead. None of those paths are screens. Host will answer a public check-in or deadline line and will refuse a roster lookup. That behavior belongs to the Host section above.

### Partner help desk exercises — not built yet

The product plan’s help-desk examples were synthetic exercises, not prize qualifications. They were: Gemini turning three fictional sessions into an agenda and checking every session id against the input; ElevenLabs narrating a room change with the text still visible; Tiger Data charting synthetic check-ins by hour without double-counting a replayed scan; Mastra routing three sample questions to an FAQ and sending an unknown question to a person. The mentor handoff example was an audio schedule whose text loads and whose playback fails. None of those calls are made. The adapter list says so. A blocked exercise was supposed to fall back to text, a local fixture, or a person.

### Expansion, engineering, and the submission brief — not built yet

The expansion table in the old product plan was event planning across two events, private benefit issuance that cannot double-issue, a real Discord approve-or-silence path, hardware reminders that cancel on the last return, judging at scale that matches the verified Google template, and an authorized MLH sync whose failed writes stay visible. Those release checks are not in this desk. The pieces the rehearsal does cover are marked above.

The engineering approach (event-scoped queries, read-only sync, explicit approval before writes, tokens kept out of prompts) was for the PrizeFit extension. It is not this page.

The brief named four categories to confirm against the internal event, the itinerary, and organizer announcements: Overall and Crowd Favorite, Best Decisions Model Usage, Best Use of an MLH Partner, and Best DevRelay Usage or Feedback. The checklist that sat under them (deadline, team rules, a recording, the existing submission URL, pitch fields) was never checked off here. This page does not submit to MLH.

### Research notes

The [Coaches Wiki](https://github.com/MLH/coaches-wiki) was described as an unreconciled migration. These pages informed the examples and still need a check with the event lead before anyone treats them as procedure:

- [Pre-event calls](https://github.com/MLH/coaches-wiki/blob/HEAD/wiki/league-events/pre-event-calls.md)
- [Helping hackers with partner tech](https://github.com/MLH/coaches-wiki/blob/HEAD/wiki/sponsors/helping-hackers.md)
- [Judging guidance](https://github.com/MLH/coaches-wiki/blob/HEAD/wiki/league-events/judging.md)
- [Hardware lab](https://github.com/MLH/coaches-wiki/blob/HEAD/wiki/league-events/hardware-lab.md)

No live Slack guidance and no spreadsheet formulas were verified when those notes were written.

The first-build demo in the old plan is the rehearsal above: six registrations, five final projects, one locked-fit draft, a missing scan, a correction that survives a second import, a withheld score, a written tie, one winner on each track, and a report of 6, 5, 10, and 2. The two-person split (one person on roster and report, one on judging) was a build order for that plan. The desk is already one static page.

## How to revise

Change the rehearsal only by editing the JSON files and the role map in `desk.js`. The map is `ROLE_TABS` and `canOpen`. The sample operations are `data/seed.json`. The season list is `data/events.json`.

Keep the name OrganizerHQ Ducky. Keep HCM. Keep the MLH sign-in visual system: graph paper, white header, Inter, navy arrow button, outlined second button, footer columns. Do not add a password. Do not call Gemini. Do not submit to MLH from this page.

The screens are in the Figma file [llSDJRhCCuvSWnAafSbP8n](https://www.figma.com/design/llSDJRhCCuvSWnAafSbP8n). The locked UI notes for a build also live in `.cursor/skills/build-ui-from-spec/SKILL.md`.

Leave PrizeFit under `prizefit/`. Do not fold that prototype into the static desk as part of a copy change.

## Run

From the repo root:

```bash
python3 -m http.server 4329 --bind 127.0.0.1
```

Open `/#/welcome`. Choose a role. The coach path “Rehearse check-in through awards” opens the eight checks. Reset puts the sample back and leaves the selected event in place.
