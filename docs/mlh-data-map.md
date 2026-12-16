# How Ducky's record maps to MLH's own data

Ducky runs on made-up data. This page maps each part of the event record in `js/store.js` (`seed()`) to the kind of data MLH keeps on its internal tools, so a real version knows where each piece would come from. It is based only on the public description of what those tools hold. No MLH data was read, and none is in this repo.

MLH staff reach these sources through one internal, read-only connection for AI assistants. Team Ducky are contractors without access, so everything below stays a mock.

## Event record → MLH source

| Ducky field (`seed()`) | What it holds | MLH source it would come from | Read or write |
|---|---|---|---|
| `event`, `app.data` | Name, dates, format, website, lead | Core database: events | Read |
| `people` (`registeredAt`, `checkedIn`, `school`) | Hackers, registration and check-in | Core: people, registrations, check-ins, schools | Read |
| `projects` (`status`, `receipt`, table) | Projects and submissions | Core: projects and submissions | Read |
| `challenges`, `awards` | Prize categories and winners | Core: prizes, sponsors | Read |
| Partner list on Partner tech | Sponsors and their deals | B2B Salesforce: accounts, contacts, opportunities | Read |
| `feedback` | Post-event comments | Core: surveys | Read |
| DEV post dialog, challenge entries | Posts about the project | DEV database: articles, tags, challenge entries | Read |
| `report`, coach notes | The coach's report | Meeting notes (Granola) and Jira/Confluence for follow-ups | Read |
| `hardware`, `loans` | Hardware lab | Not listed in those sources; stays in Ducky | Ducky |
| `judges`, `sets`, `catPicks` | Expo judging | Not listed; stays in Ducky (CSV export for MLH) | Ducky |
| `help`, `codes` | Help desk, partner codes | Not listed; stays in Ducky | Ducky |

Every MLH source is read-only in Ducky. Ducky keeps writing only to its own record (MongoDB Atlas in the live version, see `connectors/mongodb.js`), never to MLH systems.

## Rules a real connection must keep

- **Personal data.** Core holds personal data on real people. Read the fewest fields needed, show names and emails only to the roles allowed in `docs/roles.md`, and never send them to a partner API (the connectors already remove emails and phone numbers).
- **Counts before lists.** The databases cancel long queries: count first, filter by event, and add a limit.
- **Your access, not more.** Each person signs in as themselves and sees only what their own account can see. Ducky never stores their tokens.
- **No numbers made up as real.** Until a real source is connected, every count stays labeled as sample data.

## Questions to ask in the staging-helper Slack channel

Ask these in the channel where the MLH assistant answers questions about internal tools. Paste the answers back here and Ducky's sample data can match the real shape. Ask for **field names and shapes only, never real rows or personal data**.

1. In the Core database, what are the table and column names for events, registrations and check-ins? Is a check-in its own row or a timestamp on the registration?
2. What status values does a registration have (for example applied, accepted, waitlisted, confirmed, checked in)?
3. How are projects and submissions linked to an event and to team members? Can one project enter several prize categories?
4. How is a prize category stored, and how is it linked to a sponsor?
5. What do the post-event survey questions look like (field names, score scales)?
6. Which fields does an event have for format (in person, digital, hybrid), dates, time zone and venue?
7. For DEV challenge entries, how is an entry linked to an article and to a challenge?
8. Is there a staging or sample dataset that contractors can use for a demo, with no real people in it?
