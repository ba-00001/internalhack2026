# Who sees what, by user

Source: a scrape of MLH pages read on December 16, 2026, signed in as one person who is a hacker, a lead organizer and a coach at once. So some pages showed organizer tools a normal hacker would not see.

Each item is marked **seen** (seen on a page) or **guess**. No pages are invented. Where this preview (OrganizerHQ Ducky) adds something to fix a gap, it says **preview**.

## 1. Hacker

- **Pages:**
  - Profile (seen)
  - Account settings (seen)
  - My promo codes (seen)
  - Public event page (seen)
  - Event page with Overview, Challenges and My submission (seen)
  - Public gallery (seen)
- **Can do:**
  - register or cancel (seen)
  - check in when self check-in is on, from 1 hour before (seen)
  - submit a project (seen)
  - claim promo codes (seen)
  - add school email (seen)
- **Fills in:**
  - registration questions (seen)
  - submission questions per project and per member (seen)
  - T-shirt size and addresses (seen)
- **Read only:**
  - resources, after check-in (seen)
  - winners, once public (seen)
- **Locked:**
  - resources until check-in (seen)
  - the project after the organizer accepts it (preview)
- **Missing:**
  - their own table (seen as a gallery search field, no page assigns it)
  - borrowed hardware (seen as missing)
  - a real agenda (seen as one text box)
  - **preview:** My hack, Agenda with seats, Project, Hardware and Winners

## 2. Organizer, weekend hackathon (Member Event)

- **Pages:**
  - Work with MLH (seen)
  - Zoho application (seen)
  - OrganizerHQ: Dashboard, Registrations, Registration questions, Team, Resources and Settings (seen)
  - mlh.com Manage area (seen)
- **Can do:**
  - check in (seen)
  - reject with a reason (seen)
  - withdraw (seen)
  - export (seen)
  - CSV upload (seen)
  - add local categories (seen)
  - mark winners (seen)
  - turn the gallery on or off (seen)
  - invite organizers (seen)
- **Fills in:** the application fields: contact, event, eligibility, focus, venue, shipping, day-of times and extras (seen)
- **Read only:** Application Stage, Hackathon Community Manager and Organizer's Permalink, which are greyed out (seen)
- **Locked:** MLH partner challenges, "Managed by MLH" (seen)
- **Missing:**
  - the HCM's name and the review status inside OrganizerHQ (seen as missing)
  - a judging page (seen as missing)
  - tables and rooms (seen as missing)
  - hardware tracking (seen as missing)

## 3. Organizer, Hack Day

- **Pages:**
  - organize.mlh.com Hack Day application with 11 steps, each with a status (seen)
  - OrganizerHQ (seen)
- **Fills in:** steps 1 to 3 and 5 to 11 (seen)
- **Locked:** step 4, Partner Preferences, which MLH decides (seen)
- **Missing:**
  - no HCM is shown; support is by email (seen)
  - whether the Manage area applies is not known (guess)
- **Preview:** one organizer role covers both kinds of event. The application's first field picks a one-day or a weekend event, so there is one form, not two.

## 4. HCM (Hackathon Community Manager)

- **Pages:** none seen. The scrape only mentions what the HCM does (seen in the text).
- **Can do:**
  - review the website, venue, budget, sponsors and marketing (seen in the text)
  - hold the handoff and post-event calls (seen in the text)
- **Preview:**
  - Applications, where the HCM asks for a change on one field or approves
  - Event, read only
  - Report, where the HCM approves the report

## 5. MLH Coach

- **Pages:** none seen beyond the organizer tools.
- **Can do:**
  - be on site (seen in the text)
  - judge MLH partner prizes (seen)
  - run the hardware lab with a volunteer (seen)
- **Preview:** Teams, Hardware, Partner codes, MLH prizes and Report.

## 6. Judge

- **Pages:** none found. The Manage page says "assign judges" (seen).
- **Rules:**
  - judges get sets of 5 tables, with no repeats (seen)
  - their top 3 earn 3, 2 and 1 points (seen)
  - the score is points divided by visits (seen)
  - 3 judges per project, 4 minutes each (seen)
- **Preview:**
  - My tables, where judges see their own sets and scores only
  - Category

## 7. MLH staff only

- **Pages:** none seen. Partner challenges, scoring and post-event checks are done by MLH (seen in the text).
- **Preview:**
  - Season, a read-only list of events with one count definition
  - Who sees what, the table below

## 8. Any signed-in user

- **Pages:**
  - top menu, profile, developer settings, promo codes, account settings (seen)
  - public event page and public gallery (seen)
- **API:** MyMLH v4 covers sign-in and the user's own profile only. It has no event, agenda, project or check-in data (seen).
- **Preview:** the Visitor role shows the public event page. Registering switches you to the hacker view.

## Page by user

e = edit, r = read, - = no access. This is the same table as `ACCESS` in `js/store.js`, and the tests check it.

| Page | Visitor | Hacker | Organizer | HCM | Coach | Judge | MLH staff |
|---|---|---|---|---|---|---|---|
| Public event page | r | r | e | r | r | r | r |
| Event application | - | - | e | e | - | - | r |
| Setup: rooms, agenda, local challenges | - | - | e | r | r | - | r |
| Agenda and seats | r | e | e | r | r | r | r |
| Check-in desk | - | r (own) | e | r | r | - | r |
| Project and submission | - | e | e | - | r | r | r |
| Tables and rooms | - | r (own) | e | r | r | r | r |
| Judging visits and scores | - | - | e | r | e | e | r |
| Winners | r | r | e | r | e | - | r |
| Hardware lab | - | e | e | - | e | - | r |
| Partner codes | - | r (own) | - | - | e | - | r |
| Wrap-up report | - | - | r | e | e | - | r |
| Partner tech | - | - | r | - | e | - | e |
| Season and all events | - | - | - | r | - | - | e |

## Things that do not make sense, and what the preview does

1. **Counts differ.** The OrganizerHQ dashboard shows 12 and 5, Registrations shows 1,006, the Manage page shows 1,022 and 60, and its table shows 63.
   - **Preview:** one list of people feeds every count.
   - "Registered" and "Checked in" are defined once, on the Season page and in Ducky.
2. **Two sites manage the same event.**
   - **Preview:** one record. Each role sees it from its own side.
3. **Two applications ask for the same things.**
   - **Preview:** one form with an event-type field.
   - "Copy from last event" fills in the repeated answers.
4. **The organizer can't see the HCM or the review status.**
   - **Preview:** the application shows the status and the HCM's notes next to each field.
5. **"Assign judges" exists, but there is no judge page.**
   - **Preview:** a judge role with sets, scores and the rubric above.
6. **The gallery searches by table, but nothing assigns tables.**
   - **Preview:** Setup assigns rooms and tables.
   - The hacker sees their own table once tables are published.
7. **No hardware tracking.**
   - **Preview:** hardware requests and loans.
   - A hacker can't be un-checked-in while their gear is still out.
8. **The schedule is one text box.**
   - **Preview:** sessions with rooms, seats and waitlists.
9. **The HCM, coach, judge and staff screens were not seen.**
   - **Preview:** each has its own screen. They are marked "preview", not "seen".

## Ducky

The walking duck at the bottom right opens a chat. Each person gets suggested questions picked for their role, including the Visitor's signed-out view. The answers come from the event's current record (`QUESTIONS` and `ask` in `js/store.js`).

Ducky never shares codes or contact details, and it can't check people in, score or pick winners. Press Esc to close the chat.
