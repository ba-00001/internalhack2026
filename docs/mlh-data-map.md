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

## Mock contract (from the staging helper)

We asked MLH's internal-tools assistant in the staging-helper Slack channel. It suggested an **offline fixture** and gave a mock contract. It said clearly that this is **not** the Core or DEV schema, and that no synthetic staging dataset is approved for contractors yet. So Ducky runs offline only and never calls staging.

`mlhTables(state)` in `js/store.js` turns the event record into these tables. `npm run fixture` writes the sample after the full walkthrough to `v1/events/palmetto-hacks/mlh-mock.json`.

| Table | Columns | Filled from |
|---|---|---|
| `events` | `id, name, delivery_mode, starts_at, ends_at, time_zone, venue_name` | `app.data`. Mode is `in_person`, `digital` or `hybrid`. ISO 8601 times, zone `America/New_York`, venue null until rooms exist |
| `registrations` | `id, event_id, attendee_id, status, registered_at, checked_in_at` | `people`. Status `applied`, `registered`, `checked_in`, `rejected` or `canceled`. Check-in updates the same row |
| `projects` | `id, title` | submitted `projects` |
| `event_submissions` | `project_id, event_id` | submitted `projects` |
| `project_members` | `project_id, attendee_id` | each project's `team` |
| `prize_categories` | `id, event_id, name, sponsor_id` | `challenges`. Sponsor only for partner prizes, else null |
| `prize_entries` | `project_id, prize_category_id` | each project's `tracks`, so one project enters several categories |
| `survey_questions` | `id, event_id, prompt, kind, min_score, max_score` | Satisfaction 1 to 5, recommend 0 to 10. The scale lives on each question |
| `survey_answers` | `question_id, value` | `feedback` ratings, with no person id |
| `challenge_entries` | `article_id, challenge_id` | Fake DEV ids only, never live posts |

Names, emails and schools never leave Ducky's record; the tables use ids only. `tests/store.test.js` checks the statuses, the links between tables, the score ranges and that no name or email is in the export.

If a staging call is ever approved, the next question back to the assistant is which workflow the demo needs to exercise (for example registration and check-in), so the right API contract and test access can be checked.
