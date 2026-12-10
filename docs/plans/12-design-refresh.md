# Plan: A look of its own, and the name "Cafe Espresso in Japan"

Status: draft, waiting for the founder · Founder direction (2026-12-10): "디자인이 뭔가 구린 기분… 폰트도 좀 AI 스럽… 카페 에스프레소 in Japan 을 일단 이름으로" · Replaces parts of [plan 02](02-design.md) and [design-system.md](../architecture/design-system.md)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - The site looks like many AI-made sites. The home page has each of the common tells:
    - a warm off-white background (`#f5f3ed`) with a clay-red accent (`#b34b32`);
    - one word set apart in italic serif ("Find your *real* espresso.");
    - a spaced, all-caps label above the heading ("SHIBUYA · OMOTESANDO · HARAJUKU");
    - DM Sans, a common default;
    - an "→" on every card.
  - The name is still "Coffee Finder Japan (working name)".
- **What it costs:**
  - A visitor can't tell this site from a template, so it is harder to trust and to remember.
  - The pitch deck shows these screens.
  - "(working name)" in the header looks unfinished.
- **The change:**
  - A new visual direction taken from the subject (espresso, Tokyo stations), applied through the design tokens.
  - A new home hero.
  - The working name becomes "Cafe Espresso in Japan".
- **What gets better:**
  - The home page no longer has any of the tells above.
  - You would see it in a side-by-side screenshot before and after, and in the pitch deck.
- **Checked with a real person:** the founder only. Not shown to anyone else yet.

## 2. Two directions to choose from

Both keep the layout that plan 04 tested: a short map, a sticky bar, then two cafe rows on a phone's first screen. They change the colour, type, hero and card details. They don't change the information.

### Direction A: Station sign

Tokyo people find places by station, and so does this site ("By station"). The hero borrows the look of a station name board: a white board, a strong colour band, the name large in Japanese and English.

| Token | Value | Use |
|---|---|---|
| Board white | `#fbfbf9` | Page background (cool, not cream) |
| Ink | `#1c1f23` | Text |
| Line green | `#2f7d4f` | "Espresso machine" badge, map markers |
| Concrete | `#8b9096` | "No espresso machine", secondary text |
| Signal yellow | `#f2c230` | Focus ring, the one highlight |

- **Type:** one family for both languages, **BIZ UDPGothic** (Morisawa's universal-design face, free on Google Fonts; made for clear reading in Japan). Latin text uses its own Latin letters, so EN and JA look like one sign.
- **Hero:**

```
┌──────────────────────────────────────────┐
│ ████████████████████████████████████████ │  ← green band
│  渋谷・表参道・原宿                        │
│  Cafe Espresso in Japan                  │  ← large
│  11 cafes with an espresso machine       │  ← the real count, from the data
│ ████████████████████████████████████████ │
└──────────────────────────────────────────┘
```

- **Risk:** it can look like a train app if overdone. The band appears only in the hero.

### Direction B: Crema

The one thing every espresso has is crema: a hazel-brown layer with lighter streaks. The hero is a top-down view of a shot of espresso (drawn in CSS/SVG, not a photo). The rest of the page is quiet.

| Token | Value | Use |
|---|---|---|
| Steamed milk | `#f7f6f3` | Page background |
| Espresso | `#2a1d16` | Text |
| Crema | `#c58b52` | "Espresso machine" badge, markers |
| Steel | `#8f969c` | "No espresso machine", secondary text |
| Porcelain | `#ffffff` | Cards and the map frame |

- **Type:** **Bricolage Grotesque** for the name and headings (a variable font with a narrow width, so the name can be set large and tight), with the system Japanese gothic for Japanese, and the same for body text.
- **Hero:**

```
┌──────────────────────────────────────────┐
│   ( ◉ crema circle )   Cafe Espresso     │
│                        in Japan          │
│                        11 cafes with an  │
│                        espresso machine  │
└──────────────────────────────────────────┘
```

- **Risk:** brown on near-white is close to the "warm cream" look we are leaving. The background must stay cool and the crema used only in the hero and badges.

### Copy, for both

- The name is the headline. No word in a different style.
- The line under it says something true from the data: "11 cafes with an espresso machine, near Shibuya, Omotesando and Harajuku." The count updates with the data.
- No all-caps labels, no "·" lists, no "→" on cards (the whole card is already a link, plan 02).

## 3. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `src/styles/tokens.css` | Colours (light and dark), `--font-*` | Change |
| `src/styles/fonts.css`, `package.json` | The chosen font, self-hosted as now | Change |
| `src/styles/base.css` | `.eyebrow` removed or restyled | Change |
| `src/pages/[lang]/index.astro` | The hero | Change |
| `src/components/CafeCard.astro` | No "→"; badge colours from the new tokens | Change |
| `src/styles/map.css` | Marker colours | Change |
| `src/layouts/Base.astro` | Header name | Change |
| `src/i18n/strings.ts` | `siteName`, the hero line | Change |
| `public/` icons and manifest | Name and colours | Change |
| `tests/site/design.test.ts`, `tests/site/ui.test.ts` | Token names and contrast checks | Change |
| `docs/architecture/design-system.md` | The new tokens and principles | Change |
| `README.md` | The name | Change |

## 4. Done when

*Draft for the founder to edit.*

1. When anyone opens the home page, the header and hero say "Cafe Espresso in Japan" in English and the chosen Japanese name in Japanese, with no "(working name)".
2. When the home page is shown, it has none of the five tells in §1.
3. When the hero is shown, its cafe count matches the number of cafes with an espresso machine in the data.
4. When the colours are checked, all text meets WCAG AA contrast in light and dark mode (tested, as now).
5. When the page loads on a phone, two cafe rows are still on the first screen (plan 04, tested).
6. Test count before: 73 (53 + 20 DB). Test count when done: written after the build.

## 5. Not in this plan

- The final name. "Cafe Espresso in Japan" is the working name; PRD §14 test 4 still decides the real one.
- A logo beyond the name in type.
- Photos of cafes.
- New pages or features.

## 6. Decisions for me

1. **Direction:** (a) Station sign, (b) Crema, (c) something else.
   - Recommendation: (a). It comes from how this site is used (by station), it is less likely to look like any other coffee site, and its font covers Japanese and English in one family.
2. **Japanese name:** (a) カフェ・エスプレッソ・イン・ジャパン, (b) エスプレッソが飲めるカフェ, (c) keep English only in both languages.
   - Recommendation: (b). It says what the site does in plain Japanese. The English name stays the brand in both.
   - **Decided 2026-12-11: (a)** — the founder: "カフェ・エスプレッソ・イン・ジャパン". Built on its own, ahead of the rest of this plan: the header and page titles now say "Cafe Espresso in Japan" / カフェ・エスプレッソ・イン・ジャパン, with no "(working name)".
3. **Dark mode:** (a) keep it, with the new colours, (b) drop it.
   - Recommendation: (a). It already exists and is tested.
4. **Try both first?** (a) build the chosen direction only, (b) build both on the home page behind a switch for one day, pick from screenshots.
   - Recommendation: (b), if the choice is hard from words. Screenshots of both cost about an hour.
