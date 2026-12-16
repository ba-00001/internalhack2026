---
name: build-ui-from-spec
description: Builds screens from a written specification and a visual reference, keeping the specified name, roles, copy, and layout. Use when implementing UI, matching a design or screenshot, or when the user gives specifications for a page, product, or interface.
---

# Build UI from the specification

The specification wins. A screen that looks polished and ignores the spec is the wrong screen.

## Before any pixels

1. Read the spec the user named: the message, any screenshot, and the product notes.
2. List only what the spec states:
   - Product name, spelled as given
   - Role names, spelled as given
   - Which records, events, or pages are in scope
   - Visual rules: background, header, type, buttons, footer
   - Copy that must appear
   - What must not be built
3. When a newer sentence conflicts with an older screen, follow the newer sentence.

## Locked spec for OrganizerHQ Ducky

- Name: **OrganizerHQ Ducky**. Mascot line: Ducky the Debugger.
- The community-manager role is **HCM**. Never ACM.
- Scope is every event on the public MLH 2026 season: campus, high school, diversity, digital, and Global Hack Week.
- Match the MLH sign-in page: graph-paper grid, white sticky header, Inter, colorful wordmark, centered "Welcome back", white card, navy full-width arrow button, outlined second button, blue links, footer columns.
- Sign-in is a role switcher. There is no MLH password field.
- Sample operations are a rehearsal. They are not a live roster.

## Build

- Use the spec's type, color, and spacing. Do not swap in another theme.
- Use the spec's copy. No placeholder sentences.
- Include the empty, loading, and error states the spec names.
- Lay out the desktop width and a 390px phone width.

## Check against the spec

Open the built screen and confirm each locked line:

- Header, welcome lockup, document title, and footer use the specified name.
- Every role label matches the spec. Search the repo for the rejected label.
- The scope the user named is on the screen.
- The reference structure is present: header, title, card, primary button, secondary button, footer.
- A forbidden control is absent.

If a line fails, fix that line and check the screen again.
