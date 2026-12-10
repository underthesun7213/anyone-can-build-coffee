# Design critic review — Plan 12 (A look of its own, and the name "Cafe Espresso in Japan")

## Verdict
**Rework.** The diagnosis in §1 is right, and the five tells are real and visible in the code. The cure doesn't hold yet. Direction B swaps the AI template for the coffee template. Direction A swaps it for the "Tokyo travel" template. Neither palette passes the plan's own Done when 4 as written. Choose neither direction as drawn. If you have to choose, take A's cool neutrals and single type family, drop the sign hero, and build the look from the one thing only this site has: a sourced, dated fact.

## Top 3 objections

**1. Both directions replace one cliché with another, and neither uses what is actually distinctive here.**
- Direction B: "a top-down view of a shot of espresso (drawn in CSS/SVG)" in a brown-on-white palette is the most common coffee-site hero there is. It also breaks plan 02 §2.1, "no photos, gradients or decoration". Plan 12 says it "Replaces parts of plan 02" but never says which parts. Bricolage Grotesque is not a way out of "DM Sans, a common default". It is the same kind of choice: a popular free Google grotesque, picked one trend cycle later.
- Direction A: "a white board, a strong colour band, the name large in Japanese and English" is the souvenir-shop and travel-blog picture of Tokyo. It suits the overseas espresso regulars (PRD §3) as a picture of Japan, not as a tool.
- The thing this site has that no template has is in the project line: every fact has a source and a date. Neither hero shows a source or a date. "11 cafes with an espresso machine" is true but has no date, so it could be on any site.
- *Decide:* add a third direction, "the record", that A and B are judged against. The hero is the count plus "checked up to {latest date}". The status block's source and date line gets a typographic treatment (tabular figures, a hairline rule) that carries through the cards and the cafe page.

**2. The proposed colour values fail the contrast rule they promise to keep, and the token set is incomplete.**
I worked these out from the hex values in the plan with the WCAG formula, so they are approximate:
- A: Concrete `#8b9096` on Board white `#fbfbf9` is about **3.1:1**, used for "No espresso machine" and secondary text. Text needs 4.5:1.
- A: Signal yellow `#f2c230` as the focus ring on Board white is about **1.6:1**. Focus needs 3:1, and this ring is the only highlight.
- B: Steel `#8f969c` on `#f7f6f3` is about **2.8:1**.
- B: Crema `#c58b52` with white text is about **2.9:1**. As a map pin on OSM land (`#f2efe9`) it is about **2.5:1**, under the 3:1 that design-system.md requires for pins.
- Neither table has dark-mode values, even though §3 says "light and dark" and decision 3 recommends keeping dark mode.
- Neither table replaces `--accent`, which the code uses in about 20 places: links, `:focus-visible`, the Directions and primary buttons, the selected map marker, the active-row bar, field errors in `submit.astro` and `.danger` in `account.astro`. If the accent becomes green or yellow, error states lose their colour meaning.
- *Decide:* no direction can be chosen until it has a full token table in both themes (all 15 existing roles, plus an error role) with contrast results, the same format as design-system.md.

**3. The hero breaks Done when 5 on phones, and the plan doesn't say how it fits.**
- Today the phone intro is a single 24 px line, and `.eyebrow` and `.intro-note` are hidden under 600 px. That is how plan 04 fits two rows on the first screen.
- Both mockups add 3–4 lines. A adds two colour bands on top of that.
- "Cafe Espresso in Japan" "large" (say 32–44 px) runs to 2–3 lines at 375 px. So does エスプレッソが飲めるカフェ (13 full-width characters, about 570 px at 44 px).
- In Japanese, nothing stops a break inside エスプレッソ. `overflow-wrap: anywhere` on `body` makes that more likely. `word-break: auto-phrase` doesn't work in Safari.
- *Decide:* §2 needs a phone hero spec: its maximum height in px, what is hidden under 600 px, and the Japanese line breaks fixed by hand (`<wbr>` or `inline-block` phrases).

## Other issues
- **Station-sign trade dress.** A white board, a green band and a large bilingual name closely follow one railway operator's platform name boards. Naming a colour "Line green" points the same way. The legal risk is probably low. The bigger risk is that it looks like an official or affiliated transit product. It also doesn't make sense as a sign: a real board names one station, and Omotesando isn't on the same railway as Harajuku. "Use the band only in the hero" limits the damage but doesn't remove it.
- **The plan breaks its own copy rule.** It bans "·" lists, yet its own hero is `渋谷・表参道・原宿`, which is the same list made with a nakaguro. The plan also never says what the hero shows on `/ja/` versus `/en/`.
- **Grey reads as "unavailable".** In A, Concrete grey for "No espresso machine" makes those cafes look disabled. That contradicts plan 02 ("Neutral, not negative"). It will also clash with plan 11's `notice` prop, which "greys the card" for closed or moved cafes: a no-machine cafe and a closed cafe would look the same. The plan also needs to say outright that the three status icons stay, so colour is never the only signal.
- **Japanese font cost is not counted.** fonts.css says "no Japanese font file is sent". BIZ UDPGothic reverses that. Self-hosted, it is split into roughly 100 unicode-range files per weight. A Japanese page probably pulls about 10–20 of them at 20–40 KB each, so around 200–600 KB per weight, on a phone in the street. English pages pull them too, because `cafe-alt` prints Japanese names. The face has only weights 400 and 700, while the CSS uses 600 and 800, so those will be synthesised or rounded. And design.test.ts line 117 asserts `--font-ja: "Hiragino Sans"`. The complaint was about the Latin font, and the Japanese system stack is already good, so changing only the Latin face is cheaper.
- **Mixed scripts in B.** Bricolage for Latin with the system gothic for Japanese gives two different brands. The plan says "set large and tight", and tight tracking on kana looks wrong. `.intro h1 { letter-spacing: -0.03em }` already beats the `:lang(ja)` reset on specificity today.
- **The files list is wrong or incomplete.**
  - `public/` has no icons or manifest. That is an Add, and arguably out of scope until the name is final.
  - `map.css` has no literal marker colours; only its `--accent` uses change.
  - Badge colours live in tokens and `EspressoBadge.astro`, not in `CafeCard`.
  - Missing: `cafe/[id].astro`, which uses `.eyebrow` for the status heading; the `cf.` brand mark in `Base.astro` (the monogram of the *old* name, and the only brand shown under 480 px); `404.astro`; the `--font-serif`/`--font-mono` tokens; the PRD title.
- **Collisions with other plans.** Plans 09 and 10 change `cafe/[id].astro`, and 09 adds a "Chains" link to the header. With a longer name, the header at 360–480 px needs a rule. Plans 09, 10 and 11 all edit `strings.ts`, and 11 edits `CafeCard`. State the order: tokens first, then 09–11 on top.
- **The hero contradicts the banner.** The hero says "11 cafes with an espresso machine" while the banner says "Sample data — not real cafes yet". Done when 3 also needs to say what it counts: active only, and whether chain stores are included.
- **The name, as type.** With no logo (§5), the name set in type *is* the identity. "Cafe Espresso" reads like a common cafe name, and "in Japan" overclaims for three stations. PRD §14 test 4 says the name is fixed before anything public, so keep the README and manifest out of this plan.

## Decisions for me — agree or not
1. **Direction: (a) Station sign.** *Disagree as drawn.* Keep A's cool white, ink, one green for "machine" and one type family. Drop the bands and sign framing, and use objection 1's "record" hero instead.
2. **Japanese name: (b) エスプレッソが飲めるカフェ.** *Disagree.* It is a description, not a name, and it repeats the filter label `filterYes` (エスプレッソが飲める), so the brand and a filter chip would read the same. The recommendation also says "The English name stays the brand in both", which is really option (c). Choose (c), and use the (b) phrase as the Japanese tagline under the name.
3. **Dark mode: (a) keep.** *Agree.* But dark values must be in the plan before choosing. A sign-like white board has no obvious dark version.
4. **Try both: (b) switch for a day.** *Agree with changes.* Make local screenshots, with no switch code shipped. Show three unlabelled screenshots (current, new, and a stock template) to 3–5 people who aren't the founder. "About an hour" is low for two full token sets with dark values plus a self-hosted font; plan 3–5 hours.

## What would change my mind
- A full token table for the chosen direction, in both themes, with every pair at AA or better and an error role added.
- A phone screenshot at 375 × 667 in EN and JA, showing the hero plus two cafe rows, with no line break inside a word.
- A measured transfer size of the font files for `/ja/` and `/en/`, with a stated budget (for example ≤ 150 KB of fonts).
- Done when 2 replaced by a test people can do: in a 5-second look, at least 3 of 5 non-founders say what the site is for, and fewer than half pick it as "template-made" from the three screenshots.
- A hero that shows a source or a date, not just a count.
