# Functional reviews — plans 07, 09, 10, 11, 12 (2026-12-10)

**요약 (창업자용):** C-level 리뷰와 별개로, "명세대로 만들면 실제로 사람이 쓸 수 있는가"를 역할별로 다시 봤다(기능 명세 5, QA 5, 데이터·API 3, 접근성 4 = 17개). 다섯 계획 모두 지금 상태로는 바로 만들 수 없고, 막히는 문제(must fix)가 계획마다 6~11개 있다. 공통 원인은 세 가지다. ① 계획이 쓰는 기존 코드의 실제 동작을 놓쳤다: 언어 전환 시 `withBase`가 `?c=` 뒤에 "/"를 붙여 마지막 카페가 사라지고, 테스트 크롤러는 `?`가 들어간 URL을 Windows 파일로 저장하지 못하며, 카페 페이지는 closed/moved 상태를 읽지 않는다(셋 다 직접 확인함). ② "Done when" 중 상당수가 지금 테스트 환경(브라우저·로그인 세션·클립보드 없음)으로는 자동 검증할 수 없는데 "tested"로 적혀 있다. ③ 데이터 쓰기 경로가 덜 정해졌다(07의 insert/update 구분, 10의 "No → 이유" 저장 경로, 09의 체인 메모 출처 컬럼). 가장 빨리 풀 수 있는 것은 10번이고(쓰기 경로 하나와 접근성 3건), 12번은 색 토큰 전체(다크 모드, `--accent`, 포커스)를 다시 정해야 다른 계획의 UI가 안정된다.

Severity: **must fix** = blocks building (the feature would not work, contradicts the PRD, fails WCAG AA, or a Done when item can't be built or tested as written). Issues raised by more than one reviewer are merged below; the counts are after merging. Each item links the review that explains it and gives the fix.

| Plan | Reviews | Must fix | Biggest |
|---|---|---|---|
| 07 Admin cafe editor | [functional](07-functional.md) · [QA](07-qa.md) · [data](07-data.md) | **11** | `admin_save_cafe` doesn't say insert, update or upsert; saving a new-cafe submission under an existing slug silently overwrites that cafe and its methods. |
| 09 Chain guide | [functional](09-functional.md) · [QA](09-qa.md) · [data](09-data.md) · [a11y](09-a11y.md) | **6** | The chain page promises a source and date for every method and for the note, but `chains` has no source column and the reused `MethodList` shows no sources. |
| 10 Was it as listed? | [functional](10-functional.md) · [QA](10-qa.md) · [data](10-data.md) · [a11y](10-a11y.md) | **9** | The reason picked after "No" can't be saved: `answer_listed` only inserts, anon has no update path, and no row handle is returned. |
| 11 Shareable list | [functional](11-functional.md) · [QA](11-qa.md) · [a11y](11-a11y.md) | **8** | Switching EN/JA adds "/" after the query (`src/lib/lang.ts:20-25`), so the last cafe in every shared list is silently dropped. |
| 12 Design refresh | [functional](12-functional.md) · [QA](12-qa.md) · [a11y](12-a11y.md) | **9** | The palettes name 5 colours, but the site uses ~17 tokens (incl. `--accent` for links, focus, buttons, errors) and dark mode; the values given fail AA (yellow focus ring 1.62:1). |

---

## 07 Admin cafe editor ([plan](../../../plans/07-admin-cafe-editor.md))

**Must fix**
1. Save semantics: no insert/update/upsert rule, so a new cafe can overwrite an existing one; use a separate `p_cafe_id`, plain insert for new, update that raises on no match, no slug edits in v1. ([data #1](07-data.md))
2. Overlapping saves can commit "no machine" next to "machine", and an edited submission can be accepted unseen. ([data #2](07-data.md))
3. Partial payloads wipe data (missing keys, empty note, empty methods array). ([data #3](07-data.md))
4. No rule for data migrations written after the editor exists (git vs production drift; also the C-level CTO's top objection). ([data #4](07-data.md))
5. Grants and function header (security definer, `search_path`, who may execute) unspecified. ([data #5](07-data.md))
6. Setting a cafe closed/moved gives contradictory public states: `cafe/[id].astro` never reads the cafe's status, so the page still shows it open with Directions while the list drops it (PRD F3). ([functional #1](07-functional.md))
7. One `note` serves the admin and the submitter, so the submitter sees the admin's note. ([functional #2](07-functional.md))
8. No result state for Save; a save that changed nothing reads as "saved". ([functional #3](07-functional.md))
9. The form allows an active independent cafe with no espresso status. ([functional #4](07-functional.md))
10. No harness for a signed-in admin in a browser, so Done when 1, 2, 3, 4-UI and 6 are manual unless rewritten as checks on pure `cafe-form.ts` functions. ([QA #1](07-qa.md))
11. Done when wording: DW2 contradicts §2, "within 2 minutes" can't be tested end to end, DW1 "nothing loaded" and DW3 "filled in" have no expected values. ([QA #2–5](07-qa.md))

**Should fix:** submission provenance lost between submission and method row; privacy of what moves from a submission into public/git data; no change log; V-CA08 not enforced; duplicate handling for new cafes; moving a cafe can't be finished in one pass; phone layout; chain-store form state; `global-setup.ts` missing from the file list; DW4 "outside Japan" differs from the DB box rule. ([data](07-data.md), [functional](07-functional.md), [QA](07-qa.md))

**Nice to have:** full-width digits from a JA IME in coordinates; picker labels vs PRD; field-level error mapping; DW8 "a failed save keeps the form filled".

## 09 Chain guide ([plan](../../../plans/09-chain-guide.md))

**Must fix**
1. The chain note has no source: `chains` (`20261207000000_cafes.sql:64-74`) has only `checked_at`; add `note_source_type`/`note_source_url` before code reads them. ([data #1](09-data.md))
2. Method sources can't be shown as specified: the plan reuses `MethodList.astro` (no sources) and points to the cafe page (lead espresso source only), so Done when 3 contradicts the page it copies. ([functional #1](09-functional.md), [QA #1](09-qa.md))
3. A fourth header link overflows the header: about 414–416 px in Japanese on a 375 px phone, and English fails at 320 px (`Base.astro:74,104`, WCAG 1.4.10). ([a11y #1](09-a11y.md), [functional #2](09-functional.md))
4. Decision 1 (b)'s migration (more chains) has no store list, area rule or adequate sources, so it can't be written yet. ([data #2](09-data.md))
5. The fixture change can't test the sort or the closed/moved rules. ([QA #2](09-qa.md))
6. DW9 is invisible to the existing tests. ([QA #3](09-qa.md))

**Should fix:** the Doutor caveat is missing from the list row (also for screen readers); a chain with no espresso row would read "No espresso machine"; a closed chain store's page looks live; migration timestamp collides with 07/10; store counts as stores close; trailing slashes (`trailingSlash: 'always'`); heading structure and distinct store link names; tap targets; `lang` on other-language names; decision 4 is already done in the working tree (`src/lib/codes.ts:39`); test count should be about 4 unit + 8 site (+1 DB with 1 (b)). ([functional](09-functional.md), [QA](09-qa.md), [data](09-data.md), [a11y](09-a11y.md))

**Nice to have:** `localeCompare(b, lang)` for name sort and ties; Japanese line breaks in chain names; dates on the chain page; store response headers in the crawl.

## 10 Was it as listed? ([plan](../../../plans/10-was-it-as-listed.md))

**Must fix**
1. The "No → reason" step has no write path (plan line 57 vs 77); use one upsert keyed by a client-made random id. ([functional #1](10-functional.md), [QA #1](10-qa.md), [data #2](10-data.md))
2. The question asks about a machine; PRD §5 defines the status by serving espresso or an Americano. ([functional #2](10-functional.md))
3. The page (`markerStatus()`, `src/lib/map.ts:35-37`) and the DB can derive different `listed_as`; derive it like the page, refuse on disagreement, keep chain and date. ([functional #3](10-functional.md), [data #3](10-data.md))
4. Once the Worker endpoint exists (C-level CTO fix for spam lockout and IP privacy), `answer_listed` must not be executable by anon, or the per-IP limit is bypassed with the public key (`src/lib/supabase.ts:9-10`). ([data #1](10-data.md))
5. Who can read `listed_answer_counts` is stated three different ways. ([QA #3](10-qa.md))
6. No harness runs browser JS, so Done when 2–4 and the failure path can't be tested as claimed. ([QA #2](10-qa.md))
7. Focus is lost when the focused button is removed after Yes/No. ([a11y #1](10-a11y.md))
8. No live region, so "Thanks" is never announced. ([a11y #2](10-a11y.md))
9. Yes/No and the reasons have no group name; use `<fieldset>`/`<legend>`. ([a11y #3](10-a11y.md))

**Should fix:** a "No" must not change the fact, and the view must count only answers about the current fact; silent failures, no retry, double taps, no-JS state; the answered state never expires; "closed"/"something else"/chain stores pollute the metric; retention and timestamp privacy; fixture lacks a closed/moved cafe; cap tests need isolation and time control; test count is about 16, not 8; faint button outlines (1.30:1); JA reason buttons ~410 px at 375 px. ([functional](10-functional.md), [QA](10-qa.md), [data](10-data.md), [a11y](10-a11y.md))

**Nice to have:** placement before Directions; ambiguous JA reason wording; cache/status skew with `max-age=60`; migration order vs 07/09.

## 11 Shareable list ([plan](../../../plans/11-shareable-list.md))

**Must fix**
1. Language switch drops the last cafe (`withBase` appends "/" → `?c=a,b/`; verified in `src/lib/lang.ts:20-25`). ([functional #1](11-functional.md), [QA #2](11-qa.md))
2. `/{lang}/list?c=` conflicts with `trailingSlash: 'always'` (`astro.config.mjs:11`). ([functional #2](11-functional.md))
3. A "moved" link can't sit inside `CafeCard`, which is one `<a>` (`CafeCard.astro:25-42`): invalid HTML. ([functional #3](11-functional.md), [a11y #1](11-a11y.md))
4. The test crawl can't save `?c=` pages: `fileFor` (`tests/support/global-setup.ts:29-32`) makes a file name with `?`, which Windows rejects, so `npm test` fails in setup (verified). ([QA #1](11-qa.md), [functional #4](11-functional.md))
5. "Greyed" via opacity fails contrast (3.05:1 body text in light mode) while the card stays a live link. ([a11y #2](11-a11y.md))
6. "Link copied" is not announced. ([a11y #3](11-a11y.md))
7. The clipboard-blocked fallback field has no spec (name, focus, size). ([a11y #4](11-a11y.md))
8. Done when 1–2 need a browser, sign-in and clipboard, yet Done when 9 counts them as automated. ([QA #3](11-qa.md))

**Should fix:** closed/moved cards lead to cafe pages that don't say so (same root as 07 must-fix 6); "Back to the list" loses the shared list; link opens in the sender's language; no chat-app preview (OG tags); chain caveat invisible on phones; "Share" is a vague name; title/h1 of the shared page; realistic tests about 20 automated + 7 manual, not the plan's count; fixture clash with plan 09. ([functional](11-functional.md), [QA](11-qa.md), [a11y](11-a11y.md))

**Nice to have:** input tolerance in `parseShareIds`; moved-target edge cases; signing in from the shared list loses it; JA line breaks; test that `/list/` has no save buttons.

## 12 Design refresh ([plan](../../../plans/12-design-refresh.md))

**Must fix**
1. The token set is incomplete: 5 named colours vs ~17 tokens in `src/styles/tokens.css:9-30`; no `--accent`/`--accent-text` (links, focus, buttons, errors, "Delete my account") and no dark values, which `design.test.ts:56-63` requires. ([functional #1, #3](12-functional.md), [a11y #4](12-a11y.md))
2. Contrast fails AA on the plan's own values: yellow focus ring `#f2c230` 1.62:1 on the board, 1.46:1 on map tiles; muted text 3.11 (Concrete) / 2.77 (Steel); white on Crema 2.92, pins 2.55–2.80 on OSM. Computed table and passing hexes in the a11y review. ([a11y #1–3](12-a11y.md), [functional #2](12-functional.md))
3. On phones the header never shows the new name (`.brand-name` hidden under 480 px, `Base.astro:114-117`), the `cf.` mark is left from the old name and is `aria-hidden`, so the home link has no accessible name. ([functional #4](12-functional.md), [a11y #5](12-a11y.md))
4. The phone hero is unspecified and puts Done when 5 ("two rows on the first screen") at risk. ([functional #5](12-functional.md))
5. Which name goes where in Japanese is unclear, and Done when 1 has no expected JA string or mention of `（仮）`. ([functional #6](12-functional.md), [QA #4](12-qa.md))
6. Language of parts: Japanese text on `/en/` and the English name on `/ja/` need `lang` (WCAG 3.1.2). ([a11y #6](12-a11y.md))
7. Done when 4–5 say "tested", but nothing computes contrast (`design.test.ts:84-96` checks only the doc) or the first screen (`ui.test.ts:2-3`). ([QA #1](12-qa.md))
8. Done when 2 ("none of the five tells") has no scope or method. ([QA #2](12-qa.md))
9. The plan doesn't name the tests it breaks (`ui.test.ts:98-103`, `design.test.ts:94,117`). ([QA #3](12-qa.md))

**Should fix:** file list misses files that use the old look, and `public/` icons/manifest don't exist; BIZ UDPGothic breaks the "no Japanese font file" promise (`fonts.css:1-2`), with font budget and CLS; JA line breaking and heading metrics in the large hero; header fit at 375 px / reflow at 320 px; say colour is never the only signal; hero count definition; overlapping edits with 09–11 (`Base.astro`, `CafeCard.astro`, `strings.ts`); acceptance criteria for dark mode, focus, hover, error states; a test that no external font host is used. ([functional](12-functional.md), [QA](12-qa.md), [a11y](12-a11y.md))

**Nice to have:** reduced motion for an SVG crema drawing; card edges in B (1.07:1); take "before" screenshots from `main` now.

---

## Cross-plan fixes that unblock several plans

- **Cafe page ignores closed/moved status** (`src/pages/[lang]/cafe/[id].astro`): blocks 07, and is a should-fix for 09, 10 and 11. One small fix outside the plans helps all of them.
- **Fixture has no closed, moved or chain-store edge cases** (`tests/fixtures/sample-data.json`): 09, 10, 11 and 12 each need them. Add them once, with a guard that existing tests still pass.
- **No browser test harness**: 07, 10 and 11 all claim browser behaviour as "tested". Decide once: add a browser runner, or reword those Done when items as manual checks plus unit tests on pure functions.
- **Header width at 375 px**: 09 adds a nav link and 12 changes the brand. Settle the header in 12 first.
- **Migration timestamps**: 07, 09 and 10 each add migrations on 2026-12-10; give them an order.
- **Tokens before new UI**: 09, 10 and 11 add text that will use `--text-muted` and `--accent`, which 12 changes. This supports the build order in [../README.md](../README.md): 12 (reworked) before 09–11.
