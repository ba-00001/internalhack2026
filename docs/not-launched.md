# What the plan promised, and what is not launched

Checked on December 16, 2026, against these sources:

- the pitch deck "Team Ducky - MLH Internal Hackathon pitch (final)"
- its plan in "MLH 2026 Hackathon Idea" (the Features and Presentation tabs)
- `cursor-demo-video-prompt.txt` and `voice-over-script.txt`
- this repo's `main` branch

**Built** means it works in the app at the site's main page. **Partly** means some of it works. **Not launched** means it is only in the plan.

## The deck and the demo

| Item | Status | What is missing |
|---|---|---|
| Slide 2: all the issues, the 9 features and Discord | **Not launched** | The deck shows the market and 4 role problems. The 9 features and Discord are not on any slide. |
| Slide 3: tools used and partner logos | **Partly** | "Built with" lists Cursor, plain HTML and made-up people. The logos are missing. `slides/slide3-lineup.gs` adds them, with notes on what each partner would do (see [partners.md](partners.md)). |
| Slide 4: two narrated demo videos at `/demo/` | **Not launched** | The pages are not built yet. [`demo/cursor-prompt.md`](../demo/cursor-prompt.md) is the prompt that builds both in Cursor, from `main`. |
| The demo prompt itself | **Updated** | Now covers two videos (the event, 2:00; the partner tech, 1:40), current selectors and tests, and no other AI tool named. |
| Voice-over scripts | **Ready** | [`demo/voice-over-video-1.txt`](../demo/voice-over-video-1.txt) and [`demo/voice-over-video-2.txt`](../demo/voice-over-video-2.txt), Google US English at 0.92. No recorded audio yet. |

## The 9 features (Features tab)

| # | Feature | Status | What is missing |
|---|---|---|---|
| 1 | OHQ Challenges and project submissions | **Built** | Not built: a real portal, an official receipt and team member changes after submitting. |
| 2 | Mini-workshop registration | **Built** | Not built: workshop attendance (who came, not only who signed up). |
| 3 | Optional OHQ check-in page | **Partly** | Check-in works. Not built: the on/off switch for organizers, walk-ins, the virtual attendance rule and CSV or MLH import. |
| 4 | Google Drive and API integrations | **Partly** | A read-only API (`v1/events/palmetto-hacks/*.json`) and `embed.js` exist. Not built: Google Sheets sync, webhooks and choosing which fields sync. |
| 5 | Hacker and organizer feedback | **Partly** | Hackers rate the event after winners are announced, and the report shows the average. Not built: the organizer's post-event survey. |
| 6 | Organizer and coach dashboards | **Built** | Not built: a coach's "where organizers need support" view across several events. |
| 7 | Partner codes and redemption | **Partly** | Simulated send, send-again (same code) and redeem. Not built: real partner emails, expiry, region rules and live redemption status. |
| 8 | MLH judging workflow | **Built** | Judges can mark a conflict or an absent team, and organizers can export results as CSV. Not built: real judge sign-in. |
| 9 | Sharing on DEV | **Partly** | Downloads a prefilled DEV draft. Not built: publishing to DEV directly. |
| + | Discord support (slide 2 note) | **Not launched** | It exists only in the older `classic/` desk, as a simulation. The main app has none. |

## The README workflows (Issues tab)

Still "not built" in `classic/README.md`, and not added to the main app since:

- **Before the event:**
  - event-code sign-in
  - per-task owners and deadlines
  - shipment tracking ("delivered" vs "ready")
  - the cocoa machine booking
  - coach reassignment
  - a preview of reminders before a schedule change
- **Check-in:**
  - last-sync time
  - private handling of two people with the same name
- **Hardware lab:**
  - private receipts
  - scheduled return reminders
  - asset IDs
  - a quarantine for damaged gear
- **Report:**
  - dated revisions
  - an organizer export that hides coach notes
  - a separate incident record
- **Records:**
  - downloads with filters
  - an audit log
  - sync to MLH
- **Not started:**
  - helping hackers discover MLH (section 12)
  - the partner help desk exercises
  - the Apps Script and Sheets pilot (section 11)

## Also open

- **Pilot needs:** a server, MLH sign-in and real registration data. Slide 3 lists these under "What a pilot adds".
- **Hack Day organizers:** they share the weekend organizer's view.
- **The 16-step walkthrough:** it does not visit the Visitor and MLH staff views added in pull request 2.
