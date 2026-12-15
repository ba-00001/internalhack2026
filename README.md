# MLH Internal Hackathon 2026 | Issues and workflows

As a coach and organizer, I keep running into the same question at different stages of a hackathon. Who has the latest information? A check-in can matter when a hacker asks for a partner code, when a coach reviews a prize entry and when the hackathon community manager (ACM) asks for attendance after the event.

These are my observations and proposed workflows. [Product suggestions and build plan](product/README.md) covers implementation. [PrizeFit](prizefit/README.md) is the existing prototype.

## Before the event

### 1. ACM, coach and organizer coordination

**Issue.** Separate checklists and email threads make it hard to tell who owns the next step. An organizer asking about a shipment may have to wait for a coach to reach the ACM.

**Workflow.** During the organizer meeting, the ACM records dates, attendance estimates, tracks, assigned coaches and logistics. Organizers use an event code and sign in to see shared tasks. Each role gets a checklist with owners, deadlines, status and notes. The ACM can add tracking and pickup details, and the coach can confirm delivery. Organizers can reserve a time and location for the cocoa machine and keep setup questions with the booking.

## During the event

### 2. Registration and check-in

**Issue.** A registration, an attendance scan and a project entry answer three different questions. Looking them up separately slows down support.

**Workflow.** Import approved MLH records or CSV files. Match participants by event and participant ID, display each status separately and flag duplicates or missing matches. Let coaches search the roster and organizers see permitted attendance totals. Use counts to plan judging capacity and populate the final report.

### 3. Partner resources and promo codes

**Issue.** Coaches repeatedly search messages and documentation for claim links, restrictions and redemption errors.

**Workflow.** Select the event and partner to see instructions, expiry, eligibility and troubleshooting steps. Check prior issuance and any required attendance evidence. An authorized coach can issue or generate a code where supported, deliver it privately and record issuance. Escalate unresolved errors with the steps already tried.

### 4. Challenge discovery and PrizeFit

**Issue.** Teams may discover a relevant challenge after they have finished building or misunderstand what proof a sponsor needs.

**Workflow.** A hacker describes the project and technologies, selects tracks and saves a draft. PrizeFit ranks potential matches. Show the reasoning, missing evidence and relevant partner resources while the team can still act. The hacker can revise the draft and lock a report for coach review.

**Existing work.** The [Cursor prototype](prizefit/) includes a challenge catalog, roster lookup, project records and a coach dashboard. Its README describes Gemini Decision 1, fallback scoring, PGlite, PostgreSQL and optional Presage and Solana features. Live integrations still need testing. Locking a fit report neither submits a project nor confirms eligibility.

### 5. Discord support

**Issue.** Repeated questions about codes, rules and submissions take time away from in-person support.

**Workflow.** With server permission, connect the event’s MLH channel to its assigned coach. The bot privately sends the coach the original question and a draft grounded in approved resources. The coach can edit and approve a bot reply, reject it, or copy the formatted response with mentions and links to reply personally. In the last two cases the bot stays silent.

### 6. Optional hardware lab

**Issue.** Borrowers forget individual items and coaches have to reconcile returns and reminders manually.

**Workflow.** A checkout form creates a ticket such as 001. Privately send the coach and borrower an itemized receipt with quantities and due time. A public channel can show the ticket number and status only. Schedule night, morning and pre/post-ceremony reminders once the event confirms which ceremony applies. Update partial returns, remind only for outstanding items and stop when the ticket closes.

## Submissions and judging

### 7. Submission and eligibility

**Issue.** A team may believe its draft was submitted. Coaches may also see entries they cannot match to participants.

**Workflow.** Connect the MLH portal or OHQ Challenges where available. Support organizer and partner tracks. Show draft, submitted and confirmed states, flag missing fields and give teams a receipt. Link team members, repositories, demos and videos. Use PrizeFit as guidance. Check each track’s actual rules and send uncertain cases to a coach. Preserve permitted public project links for portfolios.

### 8. Judging, ranking and winners

**Issue.** Assigning tables, distributing reviews and calculating results in a separate template repeats work as submissions change.

**Workflow.** Start with the tracks recorded at the ACM meeting. Estimate capacity from attendance, then use only final, visible entries for assignments. Assign tables and configurable batches of projects. Judges sign in to see their schedule, project links and rubric. Track missing scores, conflicts and ties. Apply the approved formula per track. Organizers confirm their winners and coaches confirm MLH winners. Link each award to its project and eligible team members.

Confirm the original Google judging template, scoring formula and batch size with the ACM. “Barranquilla” is a search clue for the template.

## After the event

### 9. Coach report and ACM follow-up

**Issue.** Coaches reconstruct the weekend from several sources after the event ends.

**Workflow.** Prefill registrations, attendance, submissions, track participation, judging coverage, winners, partner issues, support requests and outstanding equipment. The coach adds what worked, what went wrong and recommendations, then approves the report. The ACM assigns follow-ups for the next organizer meeting.

### 10. Shared records and exports

**Issue.** Separate files can disagree, and each role needs a different subset of the information.

**Workflow.** Connect records by event ID. Give organizers approved participant and track exports, coaches event operations data and ACMs authorized reports. Judges see assigned projects and participants see their own records. Record approvals and corrections. Sync back to MLH only through authorized interfaces.

### 11. Lightweight implementation option

A static website backed by authenticated Google Apps Script, private Sheets and CSV imports could support an early pilot. Compare that approach with extending PrizeFit before maintaining two copies of the same records.
