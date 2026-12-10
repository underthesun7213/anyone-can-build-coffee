# Functional spec review — Plan 12

## Summary

The plan swaps a 17-token palette for a 5-row table and changes a font that the whole site inherits. But it specifies only the home hero. Links, buttons, focus, errors, dark mode and the phone header are left to whoever builds it, and they work out what fills those gaps as they go. Three things block building. (1) Neither palette maps to the tokens the code uses (`--accent`, `--surface`, `--border`, `--pin-*`, dark values), and the proposed greys and crema fail Done when 4 on their own numbers. (2) On a 375 px phone the header shows only the old `cf.` mark, so the new name never appears in the header, and the taller hero has no phone spec. (3) The plan doesn't say which name string goes where (header, hero, `<title>`) in JA. The file list misses at least six files that use `.eyebrow` or `--accent`. Two "tested" claims in §4 are not true of the current tests.

## Flows walked

- **Home, EN/JA, 375 px and 1280 px:** header → sample notice → hero → map (loading / failed / noscript) → sticky bar → filter dialog (empty result, Clear) → card → map popup.
- **Cafe page:** status block (machine / none / chain store, e.g. the Doutor sample) → Directions → Save (signed out / signed in) → Suggest a correction.
- **Submit:** signed out, then a signed-in form with validation errors.
- **Account:** signed out, signed in, admin review, delete account. My list: empty and with items. About. 404. The root `/` redirect.
- **Each page in dark mode, and with the language switch.** I did not walk closed/moved cafes or offline: closed/moved comes later (plan 11), and the service worker isn't built yet.

## Issues

**1. [must fix] The token tables don't cover the tokens the site uses, so links, buttons, focus and errors get no colour.** §2 tables vs `src/styles/tokens.css:9-30`. The code has 17 colour tokens, and the tables give 5 rows that don't name them. `--accent`/`--accent-text` alone drive links (`base.css:38`), focus (`base.css:41`), the primary Directions button (`base.css:87-91`), the filter count (`index.astro:223`), the active card (`CafeCard.astro:58-60`), the map toggle and popup link (`map.css:81,122`), field errors (`submit.astro:115-116`) and Delete account (`account.astro:81`). In A, "Signal yellow … the one highlight" reads as the accent. Then links, error text and a white-on-yellow Directions button come out at about 1.6:1. If the accent is green, errors and "Delete my account" turn the same green as "Espresso machine". **Fix:** give a full table for each direction, with a row for every existing token, light and dark. Split `--accent` into `--link`, `--focus`, `--action` and `--danger`, and add those to the design.test.ts token rule.

**2. [must fix] The proposed values fail Done when 4.** §2 vs §4.4. I estimated contrast on the page background:
- Concrete `#8b9096`: about 3.1:1. Steel `#8f969c`: about 2.9:1. Both are given for "secondary text", which needs 4.5:1.
- Crema `#c58b52` with a white icon or text: about 2.9:1. Badges and markers need 4.5:1 for text and 3:1 for the icon.
- Signal yellow as a focus ring on `#fbfbf9`: about 1.6:1. WCAG 1.4.11 asks for 3:1.

Also, "tested, as now" is not true. `tests/site/design.test.ts:84-96` only checks that the doc *lists* ratios; nothing computes them. **Fix:** change the values (or use them only as fills behind dark text) and add a test that computes contrast for each text/background token pair in both modes.

**3. [must fix] Dark mode has no values.** §2 gives light values only, and §6.3 recommends keeping dark mode. `design.test.ts:56-63` fails unless every colour token is redefined. The spec doesn't say what the A green band, B's white "Porcelain" cards or the crema circle become on a dark background. **Fix:** add dark values for each direction, or pick §6.3 (b) for now.

**4. [must fix] On a phone the header never shows the new name, and the `cf.` mark is left over from the old name.** §3 row `Base.astro`, §4.1. `Base.astro:114-117` hides `.brand-name` below 480 px, so a 375 px phone shows only `cf.` (`Base.astro:35`), short for "Coffee Finder". So Done when 1 ("the header … say[s] 'Cafe Espresso in Japan'") fails on the plan 04 target device. Plan 09 also adds a "Chains" nav link (09 §Files, `Base.astro`). Add a wider font and four 44 px nav items, and 375 px has no room left. **Fix:** say what the phone header shows: a new short mark, or the name on its own row. Measure it at 375 px with "Account", "Chains" and "English"/"日本語" together.

**5. [must fix] The phone hero is unspecified, and it puts "two rows on the first screen" at risk.** §2 hero sketches, §4.5. Today the phone hero is a single `--text-xl` line. The area label and note are hidden (`index.astro:161-162`), and the space is still tight: header 60 + notice about 36 + map 28vh (187 at 667 px) + bar about 56 + two cards. A's two bands, area line, large name and count line add about 100–150 px. B puts a circle beside three lines of text in about 340 px. Also, §4.5 "(plan 04, tested)" is wrong: `tests/site/ui.test.ts:2-3` says the first screen is only checked by eye in the preview. **Fix:** draw a 375×667 version of each hero with heights. Add a Playwright check, or name the manual check honestly.

**6. [must fix] It is unclear which name goes where in Japanese.** §6.2(b) recommends `エスプレッソが飲めるカフェ` and also "The English name stays the brand in both". `siteName` (`strings.ts:6`) feeds the header, every `<title>` (`Base.astro:29`) and the root page title (`src/pages/index.astro:15`). In A the hero also shows both scripts. **Fix:** a table of slots × EN/JA: header, hero h1, hero sub-line, `<title>` suffix, root title, README. With (b), decide whether `/ja/` ever shows "Cafe Espresso in Japan".

**7. [should fix] The file list misses files that use the old look.**
- `cafe/[id].astro:49,126`: the status heading is `.eyebrow`. Removing the class (§3 `base.css`) leaves it unstyled; restyling it changes the cafe page too.
- `submit.astro:115-116` and `account.astro:81`: they use the accent (issue 1).
- `strings.ts:29-33`: `area`, `headline*` and `introNote` should be deleted, and the hero line needs a **Japanese** version, which the plan doesn't give.
- `src/pages/404.astro` and `src/pages/index.astro` don't import `fonts.css`, so they won't get the new font.
- `design.test.ts:117` (requires Hiragino), `ui.test.ts:98-103` (asserts v0 hexes) and `tests/unit/map.test.ts:150` (accent on the map toggle) need changes.
- `src/client/my-list.ts:40` builds a "status · station" line, and `sourceChecked` uses "·". These keep a tell the plan bans.

**8. [should fix] The hero count has no definition.** §2 Copy, §4.3. It doesn't say whether the count covers only `status === 'active'`, whether chain stores count (the Doutor sample is "espresso machine" but "some stores have none"), or how it handles 1 vs many and 0. The count also sits near the bar's "{n} cafes" (`index.astro:86`), a different number. **Fix:** count active cafes where `markerStatus === 'espresso_machine'`, with singular/plural EN and `{n}軒` JA strings. Show no count line when it is 0, and label both numbers so they can't be confused.

**9. [should fix] The Japanese font is not "self-hosted as now".** §2A type, §3 `fonts.css`. Today only Latin DM Sans is sent (`fonts.css:1-2`). BIZ UDPGothic adds Japanese glyph files (many unicode-range slices; 400/700 only, not variable). EN pages will fetch them too, for the `lang="ja"` alt names on every card. A late swap moves the hero and the cards on a slow phone network. B says "system Japanese gothic … and the same for body text", which leaves unclear whether Latin body text uses Bricolage or Hiragino. **Fix:** name the package, the weights (the code uses 600/800), the subsets, and the budget in KB for the first screen. Spell out B's body font stack.

**10. [should fix] Japanese text on EN pages needs `lang`.** In hero A, "渋谷・表参道・原宿" appears on `/en/`. Without `lang="ja"` it misses the `:lang(ja)` font and line height (`base.css:15-18`), and screen readers read it with an English voice. It also uses "・" as a list, which §2 Copy bans. **Fix:** mark it `lang="ja"`, decide whether it stays, and decide what replaces it on `/ja/`.

**11. [should fix] There are no icons, manifest or meta tags to change.** §3 row "`public/` icons and manifest". The repo has no `public/`, and `Base.astro` has no description, `og:*`, `theme-color` or favicon. A renamed site shared on LINE (plan 11's links) or shown in the pitch deck will display a bare title. **Fix:** either add favicon, `theme-color` (light/dark), description and `og:title/og:image` in the new look to the file list, or drop the row and list it under "Not in this plan".

**12. [should fix] Overlapping edits with plans 09–11.** `Base.astro` (09 nav, 11 `noindex`, 12 name), `CafeCard.astro` (11 grey `notice`, 12 arrow), `cafe/[id].astro` (07, 09, 10) and `strings.ts` (all). Plan 11 "greys the card" for closed cafes, while 12 makes "No espresso machine" grey: a no-machine card and a closed card will look the same. **Fix:** say that 12 lands first, and give the closed/moved card a treatment other than the grey used for "no machine".

**13. [nice to have] Small follow-ups.**
- Removing the arrow should also remove the padding it reserved (`CafeCard.astro:49`, `--space-8` right).
- The sample notice bar uses the "no machine" colours (`Base.astro:130-131`); give it its own token.
- §6.4's "switch for one day": build both on preview branches instead of shipping a runtime switch on a page that is cached `public, max-age=60`.
- Done when 2 ("none of the five tells") should become checks: no `<em>` in h1, no `.eyebrow` and no `→` in the home HTML, no `DM Sans` in `tokens.css`.
