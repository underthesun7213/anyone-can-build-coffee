# CPO review — Plan 12 (A look of its own, and the name "Cafe Espresso in Japan")

## Verdict
**Approve with changes.** Removing the template tells is cheap, can be undone, and is worth doing before plans 09–11 add more screens in the old look. The rename should not be in this plan: it skips the name test the PRD requires (§14 test 4), and the name says more than the product covers. "Doesn't look AI-made" is tested only by the absence of five items, and both directions as written fail the contrast rule the plan says they meet.

## Top 3 objections

**1. The plan removes "(working name)" from an untested name, before M0, and the name claims more than the site covers.**
§5 says "'Cafe Espresso in Japan' is the working name; PRD §14 test 4 still decides the real one." But Done when 1 requires the header to show it "with no '(working name)'", and the README, page titles, manifest and pitch deck all switch to it. PRD §14 test 4 says to test 3 candidates and that "the name is fixed before anything public." The pitch deck is the audience §1 gives for this change. Showing it this name presents it as final. Test 4 hasn't started, and the next interviews (espresso regulars, §21 #3) are the right place to run it. On fit:
- **"in Japan":** the list covers three stations (§13). An espresso regular in Kyoto who finds the site via Reddit gets an empty answer. The chain guide is the only part that covers Japan.
- **"Cafe Espresso":** in English it reads like the name of one cafe. Decision 2(a), カフェ・エスプレッソ・イン・ジャパン, has the same problem in Japanese. Search results for the name will mostly be real cafes with that name.

Decision: take the name out of plan 12 and keep "(working name)" until test 4 is done. Otherwise add test 4 to this plan's Done when.

**2. Neither direction meets Done when 4 as written, and Done when 4 and 5 call checks "tested" that are not automated.**
Calculated with WCAG relative luminance from the plan's own values:
- A: Concrete `#8b9096` as "secondary text" on `#fbfbf9` is about **3.1:1**. Text needs 4.5:1.
- A: Signal yellow `#f2c230` as the focus ring on white is about **1.6:1**. Non-text needs 3:1.
- B: Steel `#8f969c` as secondary text on `#f7f6f3` is about **2.8:1**.
- B: Crema `#c58b52` is the badge colour. With white text, as the current pill uses, it is about **2.9:1**.

Both tables give 5 light values. `tokens.css` has 15 colour tokens in light and 15 in dark. Missing from both directions: `--accent` (every link and the Directions button, `base.css:38`), `--surface`, `--map-bg`, the `--pin-*` tokens and all dark values. Decision 3 still says "keep dark mode."

"Tested, as now" is not true. `design.test.ts` only checks that `design-system.md` *contains* ratio strings. Nothing computes contrast. `ui.test.ts:2-3` says the first screen is "checked in the preview," so "two cafe rows … (plan 04, tested)" is a check by hand.

Decision: before choosing a direction, write out all 15 tokens in light and dark for each one, with ratios. Add a test that computes contrast from `tokens.css`, and give the phone size for Done when 5 (for example 375 × 667).

**3. "Doesn't look AI-made" is a check only the founder can run, and the idea loop has no user in it.**
§1's problem is "a visitor can't tell this site from a template, so it is harder to trust." The only check is "the founder only." The primary user (§3, espresso regulars) is told that trust comes from "source and when it was checked" (PRD §1), not from type. Done when 2 ("none of the five tells") can be passed by grep, but a page can pass all five and still look generic. Direction B swaps DM Sans for Bricolage Grotesque, which has been a common choice on recent startup and AI-made landing pages, so it may only swap one tell for another. The current look is also not an old default: `design-system.md` says it was the founder's own choice in plan 04 ("2026-12 창업자 선택"). The plan never says what changed since then.

Decision: add a check with users. Show screenshots of the current look, A and B to the next 2–3 espresso-regular interviewees with no labels. Ask which one they would trust to say whether a cafe has a machine, and which looks made by a person. Record the answers under "Checked with a real person." Write the five tells as five named tests.

## Other issues
- **The files list is wrong or incomplete (checked in the repo):**
  - `public/` doesn't exist. Icons and a manifest are "Add," not "Change." The PWA is listed as unbuilt in `why-these-features.md`.
  - Badge colours live in `EspressoBadge.astro`, not `CafeCard.astro`.
  - Missing: `src/pages/[lang]/cafe/[id].astro`. Its status block uses `.eyebrow`, an all-caps "ESPRESSO STATUS" label (a tell), plus the `--pin-*` borders.
  - Missing: `account.astro` and `submit.astro`, which use `--accent` for errors.
  - Missing: the "cf." mark in `Base.astro:35`, which stands for the old name.
- **The plan drops a test it doesn't mention.** `ui.test.ts` "takes its colours from the v0 look" pins `#f5f3ed`, `#b34b32` and other hex values, so it has to be deleted or replaced. `design.test.ts:117` pins `--font-ja: "Hiragino Sans"`, which Direction A breaks. Plan 02 says "Never drop a listed test to keep the count." Name the replacements. Then write the "when done" count now, not "after the build."
- **Done when 1 fails on phones.** `.brand-name` is hidden below 480 px (`Base.astro:115`), so on phones the header shows only "cf.". At 14 px, "Cafe Espresso in Japan" next to My list, Sign in, 日本語 and plan 09's new "Chains" link won't fit in 375 px with 44 px tap targets.
- **The hero costs space on the first screen.** Today the phone intro is a single 24 px `h1`, and the eyebrow and note are hidden below 600 px. Direction A adds two bands and three lines, about 100 px or more. That works against Done when 5.
- **Direction A's font changes a decision without saying so.** Plan 02 decision 2 and `design-system.md` say there is no Japanese web font. BIZ UDPGothic for Japanese means shipping CJK subsets, likely a few hundred KB per page on a phone in the street. "Self-hosted as now" hides that cost, because today only a Latin file is sent.
- **Direction A's green competes with the status badge.** Line green `#2f7d4f` is almost the same as `--status-machine-bg` `#286149`. If the hero band is the same green as the "Espresso machine" badge, the badge stops being "the loudest thing on the page" (design-system principle 1).
- **The hero count is not defined.** Does it include chain stores, which §13 excludes from the 25–30? Doutor's chain note says "some stores have none," so counting each Doutor store as a cafe "with an espresso machine" goes against it. It must also leave out closed and moved cafes (plan 11's fixtures). Make it testable: the hero count equals the result count after the "Serves espresso" filter.
- **The plan contradicts itself on the Japanese name.** Decision 2 says "The English name stays the brand in both." Done when 1 shows the chosen *Japanese* name in the Japanese header.
- **Order against plans 07, 09, 10 and 11.** All four edit `strings.ts`. Plans 09 and 11 edit `Base.astro`, 11 edits `CafeCard.astro`, and 07, 09 and 10 edit `cafe/[id].astro`. Land the token, font and hero part of plan 12 **before** 09, 10 and 11, so the chain pages, the question block and the greyed shared-list card are built once in the new look. The name part can wait for test 4 without blocking any of them.

## Decisions for me — agree or not
1. **Direction (a) Station sign:** *Agree in part.* The station idea comes from how people use the site, which is the strongest argument in the plan. Before choosing it, fix the green clash with the badge, the yellow focus ring and the grey secondary text, and price the Japanese web font. A Latin-only display face with the system Japanese gothic keeps the idea without the download.
2. **Japanese name (b) エスプレッソが飲めるカフェ:** *Disagree for now.* It is a description, and it duplicates the filter label `filterYes`. It also contradicts Done when 1. Put it in test 4 as one of the 3 candidates rather than shipping it.
3. **Dark mode (a) keep:** *Agree.* Turning this into a plan item depends on objection 2: neither direction has dark values yet.
4. **Try both (b) behind a switch for a day:** *Disagree with the mechanism, agree with the intent.* Don't ship a switch. Build two local previews, take screenshots at 375 px and 1280 px in light and dark, and show them to users (objection 3), not only to the founder.

## What would change my mind
- Toward **Approve as is:** test 4 has been run and this name won, or the plan keeps "(working name)" visible. Both directions are fully specified with computed ratios that pass, and at least two espresso regulars picked the new look over the current one.
- Toward **Defer:** the next interviews find that espresso regulars don't care about the look and judge trust only by source and date. Then the five-tell clean-up is a 1-hour CSS change, not a plan.
