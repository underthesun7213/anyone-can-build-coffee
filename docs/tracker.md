# Tracker

Three lines for each plan: what the change does · one decision that was mine, not the agent's · one thing the agent did that I did not expect.

*"What it does" is filled in by Claude. The other two lines, and the SDLC table, are the founder's own, written in Korean and translated (2026-12-10).*

## 01-skeleton

- **What it does:** the site reads four CSVs, checks them before every build, and shows a cafe list and cafe pages in English and Japanese. Pull requests run the checks, and `main` deploys to GitHub Pages.
- **My decision:** At first I meant to start on GitHub Pages; now the site is being prepared to deploy through Cloudflare.
- **What I did not expect:** The plan was to deploy the CSV files whole as a static site, and at the first step I wondered whether that was fine as it was. Thinking about adding features like sign-in, and about the value of curating the data, I decided the data belonged in a database.

## 02-design

- **What it does:** colour, type and spacing tokens in light and dark. Espresso status badges use colour, text and an icon together. The whole card is a link, and tap targets are 44 px.
- **My decision:** The badge image can't be just a coffee cup. It has to show that this is about espresso.
- **What I did not expect:** The design kept drifting toward AI slop. It needs more reference research, and my own review and instructions to fix it.

## 03-map

- **What it does:** a Leaflet and OpenStreetMap map above the list. Markers use the badge colours and icons, and tapping one opens a popup with a link to the cafe. One finger scrolls the page with a "two fingers" hint, a touch-only toggle allows one-finger panning, and Ctrl/⌘ + wheel zooms.
- **My decision:** Leaflet + OSM. The Google Maps API was too much, both practically and in cost.
- **What I did not expect:** Touch didn't work well inside the map. That was meant to stop the map moving while scrolling the page up and down, but not being able to touch and scroll the map was more annoying, so I changed it.

## 04-ui

- **What it does:** the list and cafe pages in the v0 look. On a phone, a short map sits above a sticky bar (Near me / By station, Filter, count), and two cafe rows fit on the first screen. From 1100 px the list is on the left and the map on the right, and rows and markers highlight each other. Location is asked for only when Near me is tapped. The cafe page opens with the espresso status, its source and the checked date.
- **My decision:** It is an espresso map, so cafes with an espresso machine are the ones that stand out.
- **What I did not expect:** It was misread as trying to tell apart fully automatic, semi-automatic and manual machines, and even machine models, so I put the emphasis on espresso.

## 05-accounts

- **What it does:** browsing stays open to everyone. Signing in with Google lets a person save cafes to My list and send a new cafe or a correction. Each person can change or delete only their own saved cafes and pending submissions, and only an admin accepts or rejects; the database enforces this with RLS and checks every field. About explains what is stored under APPI, and "Delete my account" removes it all.
- **My decision:** Sign-in supports Google accounts only. I judged that also allowing email sign-in wouldn't add much.
- **What I did not expect:** I meant to keep the cafe data in CSV and use Supabase only for sign-in. But both from a general point of view and from the point of view of curating the data, that wasn't right, so I decided to store it in the database.

## 08-espresso-machine-or-not

- **What it does:** the first question is now "is there an espresso machine?". Cards, map markers and the filter show two states (machine / no machine); semi- or fully automatic appears as a detail line on the cafe page only when a source names it. A new code, `espresso_machine`, lets a cafe that clearly serves espresso be listed without knowing the machine type, which added 6 cafes. The submit form asks Yes / No / Not sure.
- **My decision:** Show simply whether you can drink espresso. The kind of machine doesn't matter.
- **What I did not expect:** It was messy because it tried to split things into several levels of detail. I decided to focus on one thing.

## 06-cafes-in-db

- **What it does:** cafe data moved from four CSV files into Supabase tables, with the data rules as database constraints, and the site moved from GitHub Pages to Cloudflare Workers at espresso-japan.juha.dev. Pages read the tables when they are visited, so an admin's change shows within about a minute with no deploy. The old address redirects to the new one. The first real data is in: 5 independent cafes and 19 chain stores around the three stations.
- **My decision:** Cloudflare builds straight from the repository. I chose not to use GitHub Actions because there are no other steps before or after deploying. If that kind of work is needed later, I'll connect it. (The site isn't yet at the stage of being deployed and updated as it goes.)
- **What I did not expect:** I wanted to add a step that verifies the cafe data. But that isn't realistic, so I removed it.

## Decisions by SDLC stage

The most important decision at each stage, and why.

| Stage | Decision and why |
|---|---|
| Planning and research | **Planning:** a map for people who want to drink espresso in Japan. **Research:** through Reddit, interviews and so on, I learned that demand for this isn't large, but it is a niche that a small number of people need. |
| Design | Sort cafes by whether they have an espresso machine. Going further into roasting or specialty coffee would be too much and would blur the target. |
| Build | Use parallel agents. Working with only one agent in one session is inefficient. |
| Test and review | Run a functional review after the C-level review. They have different purposes: the C-level review looks at the plan at the planning stage, and the functional review looks at the plan for the build stage. |
| Deploy | Move from GitHub Pages to Cloudflare Workers. It connects to a domain I run myself, which keeps things in one place and makes it easier to grow later, so the site isn't tied to what GitHub Pages can do. |
| Maintain | I won't go around checking cafes in person. For now I start with chains, using sources such as official websites. Chains are easy to reach, so they help people across the country more than independent cafes in Shibuya, Omotesando and Harajuku do. |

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
| 2 | Turn on accounts: Supabase project (Tokyo), Google OAuth client, two Actions secrets | Sign-in works on the live site (code and tests done in plan 05) |
| 5 | Architecture pass: names and dead code | No unused code; names match across data, code, CSS and tests; noted in the design doc |
| 6 | Brainstorming and the press release (done 2026-12-10) | Both in `docs/` |
| 7 | Tracker: my two lines for each plan, and the weekly journal (plan lines and SDLC table done 2026-12-10) | Every plan and every week filled in, in my own words |
| 8 | Retrospective, five lines, one per SDLC stage (done 2026-12-10) | `docs/retrospective.md` |
| 9 | Presentation: the four lines at the top (problem · what it costs · the change · what gets better) | Written and in the deck |
| 10 | Real cafe data | Reviewed and swapped in for the sample data |
