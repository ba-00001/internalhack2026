# OrganizerHQ Ducky

The season desk is [index.html](index.html). The name is OrganizerHQ plus Ducky the Debugger, the MLH mascot. It uses the MLH page system (grid, white bar, navy arrow button, footer columns) and opens every event on the public [2026 season schedule](https://www.mlh.com/seasons/2026/events). Sample check-in, judging, and the report are a rehearsal. They are not a live roster.

# MLH Internal Hackathon 2026 | Issues and workflows

As a coach and organizer, I keep running into the same question at different stages of a hackathon. Who has the latest information? A check-in can matter when a hacker asks for a partner code, when a coach reviews a prize entry and when the hackathon community manager (ACM) asks for attendance after the event.

These are my observations and proposed workflows. [Product suggestions and build plan](product/README.md) covers implementation. [PrizeFit](prizefit/README.md) is the existing prototype.

## Before the event

### 1. ACM, coach and organizer coordination

**Issue.** Separate checklists and email threads make it hard to tell who owns the next step. An organizer asking about a shipment may have to wait for a coach to reach the ACM.

**Workflow.** During the organizer meeting, the ACM records dates, attendance estimates, tracks, assigned coaches and logistics. Organizers use an event code and sign in to see shared tasks. Each role gets a checklist with owners, deadlines, status and notes. The ACM can add tracking and pickup details, and the coach can confirm delivery. Organizers can reserve a time and location for the cocoa machine and keep setup questions with the booking.

**Full details and edge cases**

At the planning call, capture venue access, local time zone, expected and maximum attendance, staffing shifts, room contacts, receiving hours, demo format, available tables, judging window and backup location. Read back unresolved decisions and give each a named owner and next check-in.

- **Shipment marked delivered but missing.** The organizer checks the receiving desk and confirms package count. The coach records what actually arrived. The ACM follows up on the missing items. Keep “delivered” separate from “ready for use.”
- **Coach reassigned.** Transfer open tasks and pending support requests to the replacement. Remove prior access and ask the replacement to acknowledge the handoff.
- **Schedule changes.** Preview affected reminders, room bookings and judge availability before publishing. Replace obsolete reminders. Preserve completed tasks.
- **Ready when** every critical task has an owner, deadline and fallback. A cocoa machine reservation, for example, needs a location, setup volunteer, venue approval and cleanup owner.

## During the event

### 2. Registration and check-in

**Issue.** A registration, an attendance scan and a project entry answer three different questions. Looking them up separately slows down support.

**Workflow.** Import approved MLH records or CSV files. Match participants by event and participant ID, display each status separately and flag duplicates or missing matches. Let coaches search the roster and organizers see permitted attendance totals. Use counts to plan judging capacity and populate the final report.

**Full details and edge cases**

At the desk, verify the event before looking up the participant. Display the last sync time and source. A repeat scan should show the original time without increasing attendance.

- Two people share a name or use different emails. Ask for a registration reference privately and queue ambiguous matches for a coach. Never merge on name alone.
- A walk-in arrives while the network is down. Record a provisional entry with a unique local ID if the event allows walk-ins. Reconcile it before counting confirmed attendance.
- A remote participant has no physical scan. Apply the track’s virtual attendance rule. Unknown status stays under review.
- The coach signs off on corrections with a reason. An older CSV cannot silently reverse them.

### 3. Partner resources and promo codes

**Issue.** Coaches repeatedly search messages and documentation for claim links, restrictions and redemption errors.

**Workflow.** Select the event and partner to see instructions, expiry, eligibility and troubleshooting steps. Check prior issuance and any required attendance evidence. An authorized coach can issue or generate a code where supported, deliver it privately and record issuance. Escalate unresolved errors with the steps already tried.

**Full details and edge cases**

Start with “What are you trying to build, and where did you get stuck?” Separate account setup, benefit redemption, first successful API call and integration with the project.

- **Already claimed.** Check the existing issuance and account privately. A delivery retry uses the same claim record. Two coaches clicking together should allocate one benefit.
- **Expired, exhausted or region restricted.** Confirm the current offer, stop issuing unavailable codes and offer a documented alternative. Avoid promising replacement credits.
- **Technical failure.** Capture the product, step, sanitized error, time and smallest failing example. Leave out tokens, codes and personal data. Route unresolved cases to an available mentor or assigned coach and schedule a follow-up.
- **Resolved when** the hacker can demonstrate the next working step or has a specific escalation owner. Track issued, delivered and redeemed separately when the provider exposes those states.

### 4. Challenge discovery and PrizeFit

**Issue.** Teams may discover a relevant challenge after they have finished building or misunderstand what proof a sponsor needs.

**Workflow.** A hacker describes the project and technologies, selects tracks and saves a draft. PrizeFit ranks potential matches. Show the reasoning, missing evidence and relevant partner resources while the team can still act. The hacker can revise the draft and lock a report for coach review.

**Existing work.** The [Cursor prototype](prizefit/) includes a challenge catalog, roster lookup, project records and a coach dashboard. Its README describes Gemini Decision 1, fallback scoring, PGlite, PostgreSQL and optional Presage and Solana features. Live integrations still need testing. Locking a fit report neither submits a project nor confirms eligibility.

**Full details and edge cases**

Ask about skill level, time left, existing stack, team size and the feature the hacker wants to show. Offer one practical first step and one stretch idea. For someone without a team, suggest an opt-in introduction by interest and complementary skills.

- A project spans two tracks. Display the requirements, missing evidence and next action separately for each. Let the team decline a suggestion.
- A rule changes after a report is locked. Preserve the original and offer a fresh review with the changed rule highlighted.
- When the model is unavailable, show a labeled checklist using verified rules. Never use fit scores to rank teams or pick winners.
- See [sample builds and mentor handoff](product/README.md#partner-help-desk) for examples.

### 5. Discord support

**Issue.** Repeated questions about codes, rules and submissions take time away from in-person support.

**Workflow.** With server permission, connect the event’s MLH channel to its assigned coach. The bot privately sends the coach the original question and a draft grounded in approved resources. The coach can edit and approve a bot reply, reject it, or copy the formatted response with mentions and links to reply personally. In the last two cases the bot stays silent.

**Full details and edge cases**

Show the coach the thread, event, draft, source and last verification date. A second coach can claim an unattended question. Only one response can be sent for each approved revision.

- If the hacker edits the question, invalidate the old approval. If the message disappears, cancel the reply.
- If DMs are blocked, move the request to the private coach queue. Never post participant status or codes publicly.
- For sensitive concerns, suppress automated responses and route privately to the designated human contact. Keep details out of routine reports.
- A personal reply closes the request and cancels queued bot sends.

### 6. Optional hardware lab

**Issue.** Borrowers forget individual items and coaches have to reconcile returns and reminders manually.

**Workflow.** A checkout form creates a ticket such as 001. Privately send the coach and borrower an itemized receipt with quantities and due time. A public channel can show the ticket number and status only. Schedule night, morning and pre/post-ceremony reminders once the event confirms which ceremony applies. Update partial returns, remind only for outstanding items and stop when the ticket closes.

**Full details and edge cases**

Before opening, reconcile physical counts against the event inventory. Have a volunteer practise a checkout and return on a training record. Track asset identifiers for individual devices and quantities for accessories.

- Ticket 001 includes a board and two cables. Returning the board and one cable leaves one cable outstanding. Recheck the balance immediately before every reminder.
- Two borrowers request the last device. Reserve it once and offer the other borrower a waitlist. Quarantine damaged gear for review.
- A failed DM creates a private follow-up task. At close, reconcile containers against open tickets, record discrepancies and assign follow-up before packing.

## Submissions and judging

### 7. Submission and eligibility

**Issue.** A team may believe its draft was submitted. Coaches may also see entries they cannot match to participants.

**Workflow.** Connect the MLH portal or OHQ Challenges where available. Support organizer and partner tracks. Show draft, submitted and confirmed states, flag missing fields and give teams a receipt. Link team members, repositories, demos and videos. Use PrizeFit as guidance. Check each track’s actual rules and send uncertain cases to a coach. Preserve permitted public project links for portfolios.

**Full details and edge cases**

Record the official project ID, submission timestamp, event time zone, entered tracks, members and links. Show the portal receipt separately from a local save.

- A timeout follows submission. Look up the official receipt before retrying. Keep the status pending until confirmed.
- A repository is private or the demo link fails. Ask for judge access or permitted backup evidence. Never require public disclosure without checking the rules.
- A team changes members, misses the cutoff or disputes a timestamp. Preserve the original version and route the exception to the track owner. Record the ruling and which tracks are affected.
- A withdrawn project leaves the active queue. Notify assigned judges and retain prior review history.

### 8. Judging, ranking and winners

**Issue.** Assigning tables, distributing reviews and calculating results in a separate template repeats work as submissions change.

**Workflow.** Start with the tracks recorded at the ACM meeting. Estimate capacity from attendance, then use only final, visible entries for assignments. Assign tables and configurable batches of projects. Judges sign in to see their schedule, project links and rubric. Track missing scores, conflicts and ties. Apply the approved formula per track. Organizers confirm their winners and coaches confirm MLH winners. Link each award to its project and eligible team members.

**Full details and edge cases**

Use the [MLH Demos and Judging template](https://docs.google.com/spreadsheets/d/1YZRwvKlN-rNBbLj1qhFWH2WgKu8JTKOEy-KDdngzCP0) linked by the Coaches Wiki as a reference. Verify its current version, scoring formula, review count, tie procedure and award limits with the event lead before use.

- **Capacity.** Twelve projects needing two visits require 24 reviews. Four judges with 30 minutes each and five minutes per visit can provide exactly 24, with no buffer. Losing one judge leaves six uncovered. Flag the gap before publishing.
- **Assignment.** Check availability, conflicts, accessibility and table overlap. A team entering two tracks keeps one table. Give each track its own evaluation. For virtual teams, use a private demo slot.
- **Disruption.** If a judge leaves, reassign only outstanding reviews. If a team misses a visit, mark it for follow-up under event rules. Never substitute zero for a missed visit.
- **Ranking.** Display the rubric version, completed reviews, score breakdown and outstanding disputes. Compare unrounded totals. A tied result goes to the approved tie process. No alphabetical or AI tie-break.
- **Confirmation.** Check partner evidence, team membership and award limits before announcing. If a correction changes a winner, retain the previous result, reason and approver and regenerate affected reports.

## After the event

### 9. Coach report and ACM follow-up

**Issue.** Coaches reconstruct the weekend from several sources after the event ends.

**Workflow.** Prefill registrations, attendance, submissions, track participation, judging coverage, winners, partner issues, support requests and outstanding equipment. The coach adds what worked, what went wrong and recommendations, then approves the report. The ACM assigns follow-ups for the next organizer meeting.

**Full details and edge cases**

Count distinct participants and projects per event. Track entries are separate. A project entered in three tracks counts once in the event total and three times in track activity.

- Show missing data as unknown with the last successful sync time. List open equipment tickets, disputed results and unanswered support requests with owners.
- Ask the coach what surprised them, which partner questions recurred and what the next organizer meeting should address.
- Preserve the approved report. Later corrections create a dated revision with changed totals. Send the ACM only the appropriate version and keep sensitive incident details separate.

### 10. Shared records and exports

**Issue.** Separate files can disagree, and each role needs a different subset of the information.

**Workflow.** Connect records by event ID. Give organizers approved participant and track exports, coaches event operations data and ACMs authorized reports. Judges see assigned projects and participants see their own records. Record approvals and corrections. Sync back to MLH only through authorized interfaces.

**Full details and edge cases**

Apply the same role checks to screens, downloads and direct requests. Include event, export time and applied filters in each export. Exclude private notes, codes and unrelated participant fields by default.

- A judge who guesses another project URL receives no data. A former coach loses access when the assignment ends.
- Preview malformed rows, duplicate identifiers and unknown event IDs before import. Reject mismatched events. Report accepted and rejected counts.
- If an external write times out, check the destination before replaying. Preserve the local change until the destination acknowledges it.

### 11. Lightweight implementation option

**Issue.** Maintaining separate prototypes can leave judges and coaches looking at different records.

**Workflow.** A static website backed by authenticated Google Apps Script, private Sheets and CSV imports could support an early pilot. Compare that approach with extending PrizeFit before maintaining two copies of the same records.

**Full details and edge cases**

Pilot one event with synthetic records. Select one authoritative data source per field. Use the official portal for submission status and the event roster for attendance. Keep imported snapshots read-only and log local corrections separately.

- When a provider is offline, show the last successful update and disable actions that require live confirmation.
- Before choosing Sheets or PostgreSQL, test simultaneous check-ins, two judges saving scores and a repeated import. Compare totals after reload and verify each user sees only their event.

### 12. Helping hackers discover MLH

**Issue.** A first-time attendee might know the prize table but have no idea how to join a team, find another event or keep learning afterward.

**Workflow.** Ask what they want to do next. Offer a short introduction to Major League Hacking, one relevant resource and a concrete next step. Let the hacker save a link without joining a mailing list.

**Full details and edge cases**

- **Find a team today.** Ask for an interest, a skill they want to learn and permission to introduce them. Offer an in-person alternative if they do not use Discord.
- **Keep building.** Point to [MLH](https://www.mlh.com/) and help the hacker find events or learning opportunities matching their location, availability and experience. Verify eligibility and dates before recommending a specific program.
- **Explore challenges.** Start with the event’s active tracks. Use the [public prize directory](https://www.mlh.com/events/prizes) for exploration. If a listing is absent from the event brief, ask the coach before promising eligibility.
- **Help organize.** Offer an introduction to the organizer lead with consent. Keep contact details private. If a resource is stale, report it to the ACM and provide a verified alternative.

## Research notes

These are proposed product behaviors and illustrative scenarios. The [Coaches Wiki](https://github.com/MLH/coaches-wiki) describes an unreconciled migration. Its pre-event calls, hardware lab, partner support and judging sections informed these examples. Confirm current procedures with the event lead. No live Slack guidance or spreadsheet formulas were verified.
