# Product suggestions | MLH Internal Hackathon 2026

[Issues and workflows](../README.md) · [PrizeFit setup](../prizefit/README.md)

**Recommendation.** Extend PrizeFit for one event. Show how a coach can take a team from check-in to a confirmed award and produce the ACM report without retyping the results. The steps below describe proposed work.

## First build | One event, two tracks

Use synthetic data, one organizer track, one MLH track and two judges. Run the existing Next.js app from the prizefit directory. Verify its local database, draft saving and coach dashboard before extending them. Keep pilot data local until access controls pass testing.

| Step | What the user sees | What to implement |
| --- | --- | --- |
| 1. Set up | ACM selects the event and tracks | Seed one event, roles and track rules. Import roster and submission CSVs with a preview of unmatched rows. |
| 2. Check in | Coach sees attendance separately from registration | Match event and participant IDs. Store corrections with reviewer and reason. |
| 3. Review fit | Team sees relevant prizes and missing evidence | Reuse the challenge catalog and locked report. Label the scoring source. Keep recommendation scores out of judging. |
| 4. Review entries | Coach sees final entries, drafts and exceptions | Store official submission status separately from report status. Check eligibility per track. Send missing evidence to review. |
| 5. Judge | Judge opens an assigned table and scores a project | Generate balanced assignments. Save one review per judge, project and track. Use a clearly labeled demo rubric until the template is verified. |
| 6. Confirm | Track owner sees coverage, ties and provisional ranking | Block confirmation while required scores or ties remain unresolved. Save the approving user, project and eligible members. |
| 7. Report | Coach previews an ACM summary and exports results | Calculate counts from event records. Add coach notes, approve and export a role-filtered CSV. |

### Demo script and acceptance test

Import six teams with one project each. Five entries are final and one is a draft. One finalist has a missing check-in for a track that requires attendance.

1. Show the draft excluded even if its PrizeFit report is locked. Show the missing scan in the review queue.
2. Verify the missing scan against the demo roster and record the correction. Import the same file again. No duplicates should appear and the reviewed correction should remain visible.
3. Put three entries in one track and two in the other. Give each project two independent reviews. Withhold the tenth score and show that its track cannot close.
4. Submit the last score. Resolve any tie under the demo rules. Confirm one winner per track.
5. Open the report. Expect six registrations, five final projects, ten reviews and two awards. Check that the organizer export excludes private coach notes.

### Two-person build order

- Developer A owns event setup, roster imports, participant matching, report and export.
- Developer B owns submission status, track rules, judge assignments, scoring and winner confirmation.
- Together, agree on event, participant, project and track IDs first. Run the demo after joining the two flows. Reserve the last 90 minutes before the verified deadline for submission and recovery.
- If time runs short, seed assignments manually and use a CSV snapshot. Preserve the full walkthrough and clearly label simulated steps.

## Expansion plan

| Phase | Experience added | Release check |
| --- | --- | --- |
| Event planning | ACM creates an event, assigns checklists and shares shipping and equipment updates | A second event cannot read the first event’s tasks. |
| Partner support | Coaches search approved resources and issue benefits privately | Repeated requests cannot issue a second code accidentally. |
| Discord | Coach receives a sourced draft and chooses approval or personal reply | Reject, timeout and copy-only actions produce no public message. |
| Hardware | Itemized checkout receipts, partial returns and scheduled reminders | Returning the last item cancels pending reminders. |
| Judging at scale | Multiple tracks, judge groups, availability, conflicts and late entries | Published assignments stay stable and sample results match the verified Google template. |
| MLH integration | Authorized roster and submission sync, confirmed awards and ACM history | Replaying an import is safe. Failed writes are visible and recoverable. |

## Engineering approach

Reuse Next.js and the existing PGlite/PostgreSQL layer. Add migrations for event memberships, team members, track entries, assignments, reviews, awards and reports. Scope every query and export to the signed-in user's event and role. Treat an event code as a lookup only.

Use one import interface for CSV and future MLH APIs. Record source IDs, timestamps and changes. Start with read-only sync and require explicit approval for writes. Use a background worker for Discord delivery and hardware reminders. Keep tokens and participant data out of public pages and external model prompts.

## Competition and partner checks

The following categories and deadline come from the supplied submission brief. Confirm them against the [internal event](https://www.mlh.com/events/mlh-internal-hackathon-2026), itinerary and organizer announcements. The [public partner directory](https://www.mlh.com/events/prizes) is a discovery list. Internal eligibility remains unverified.

- **Overall and Crowd Favorite** — Show the missing scan, the prevented judging error and the completed report. Measure actual time or steps saved before claiming impact.
- **Best Decisions Model Usage** — Check the required model against PrizeFit’s configuration. Test a real recommendation with synthetic inputs and show its evidence. Identify fallback runs accurately.
- **Best Use of an MLH Partner** — Check each eligible offer, redemption deadline, free quota and setup cost. Verify existing SpaceXSI access. Prioritize one working integration the team can demonstrate. Defer optional Presage and Solana features unless they solve a verified need.
- **Best DevRelay Usage or Feedback** — Use the requested MCP workflow. Record actual steps, field limitations and reproducible feedback.

### Submission checklist

- [ ] Verify the supplied December 16, 2026, 10 AM EST deadline, team rules, allowed prior work and judging rubric.
- [ ] Run the build and demo from the prizefit directory. Verify deployment root, live links and a backup recording.
- [ ] Review the [existing submission](https://www.mlh.com/events/mlh-internal-hackathon-2026/submissions/new) under the correct account before creating anything.
- [ ] Prepare the pitch, description, technologies, team, GitHub, demo, video and extra links. Separate coding tools from runtime models. Document actual partner usage per category.
- [ ] After authorized submission, verify the final URL, timestamp, categories and saved fields.
