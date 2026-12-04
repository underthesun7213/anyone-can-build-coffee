# Tracker

Three lines for each plan: what the change does · one decision that was mine, not the agent's · one thing the agent did that I did not expect.

*"What it does" is filled in by Claude. The other two lines are the founder's to write.*

## 01-skeleton

- **What it does:** the site reads four CSVs, checks them before every build, and shows a cafe list and cafe pages in English and Japanese. Pull requests run the checks, and `main` deploys to GitHub Pages.
- **My decision:**
- **What I did not expect:**

## 02-design

- **What it does:** colour, type and spacing tokens in light and dark. Espresso status badges use colour, text and an icon together. The whole card is a link, and tap targets are 44 px.
- **My decision:**
- **What I did not expect:**

## 03-map

- **What it does:** a Leaflet and OpenStreetMap map above the list. Markers use the badge colours and icons, and tapping one opens a popup with a link to the cafe. One finger scrolls the page with a "two fingers" hint, a touch-only toggle allows one-finger panning, and Ctrl/⌘ + wheel zooms.
- **My decision:**
- **What I did not expect:**

## 04-ui

- **What it does:** the list and cafe pages in the v0 look. On a phone, a short map sits above a sticky bar (Near me / By station, Filter, count), and two cafe rows fit on the first screen. From 1100 px the list is on the left and the map on the right, and rows and markers highlight each other. Location is asked for only when Near me is tapped. The cafe page opens with the espresso status, its source and the checked date.
- **My decision:**
- **What I did not expect:**

## Journal

One entry a week, in my own words: what I did, what I decided, what I'm stuck on.

### Week of 2026-11-16

-

### Week of 2026-11-23

-

### Week of 2026-11-30

-

## Not done yet

Checked against the course rubric on 2026-12-04, against the files on `main` and in open PRs. Each line: what · done when.

| # | What | Done when |
|---|---|---|
| 1 | Merge #9 → #10 → #11 → #12 and deploy | The live site shows the map, the new UI and PRD v0.7; plans 03–04 are on `main` |
| 2 | Login and per-user data with row-level security | Sign-in works on the live site; per-user rows have an RLS policy `user_id = auth.uid()`; a test shows user B can't read user A's rows; keys only in environment variables |
| 3 | Privacy notice under APPI (SC-05 About) | The About page says, in EN and JA, what is collected, why, how long it's kept and how to delete it |
| 4 | Input checks for anything a user types | Checked in the browser and in the database, with tests |
| 5 | Architecture pass: names and dead code | No unused code; names match across data, code, CSS and tests; noted in the design doc |
| 6 | Brainstorming and the press release | Both in `docs/` |
| 7 | Tracker: my two lines for each plan, and the weekly journal | Every plan and every week filled in, in my own words |
| 8 | Retrospective, five lines, one per SDLC stage | `docs/retrospective.md` |
| 9 | Presentation: the four lines at the top (problem · what it costs · the change · what gets better) | Written and in the deck |
| 10 | Real cafe data | Reviewed and swapped in for the sample data |
