# Plan: "Was it as listed?" on the cafe page

Status: draft, waiting for the founder · Source: [PRD §7 SC-03, §8 F6, §11, §12, §20 #2](../prd.md), [why-these-features.md](../why-these-features.md) row 9 · Builds on [plan 05](05-accounts.md) (Supabase, RLS) and [plan 08](08-espresso-machine-or-not.md) (the two statuses)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - Every status on the site comes from a web page: a menu, a review, a social post. Some of those pages are old.
  - Nobody checks the cafes again. The founder doesn't visit, and there is no monthly re-check (PRD §20 #1 and #2).
  - So when a status is wrong, nobody finds out. A visitor walks to a cafe for espresso, finds no machine, and leaves.
- **What it costs:**
  - The visitor wastes a trip, and stops trusting the site.
  - The founder can't see which cafes are wrong, or whether the list is right most of the time. The PRD target (§12: at least 80% "yes") has nothing to measure it.
  - The way to report it now is "Suggest a correction", which needs a Google sign-in and a source link. Few people standing in a cafe will do that.
- **The change:**
  - Under the status on a cafe page, one question with two buttons: **"Was it as listed: Espresso machine?" Yes / No** (or "No espresso machine", whichever the cafe has).
  - No sign-in. One tap. "No" asks one more tap for what was different, and offers the correction form.
- **What gets better:**
  - The founder gets a "yes" share per cafe and for the whole site, and a short list of cafes to check first.
  - You would see it as rows in the new `listed_answers` table, and the `listed_answer_counts` view showing yes ÷ (yes + no).
- **Checked with a real person:** not yet. The Reddit answers show people want to know where espresso is; nobody was asked whether they would tap a button after a visit. Before launch there are almost no visitors, so the first weeks will have very few answers.

**What exists now:** no analytics at all. There is no GoatCounter script or account in the code (`src/`, `astro.config.mjs`, `wrangler` config). The About page says signed-out visitors are "stored nothing about". The PRD's plan (GoatCounter events, §11) was written before Supabase existed.

## 2. What changes for the user

| Where | Now | After |
|---|---|---|
| Cafe page (SC-03), under the status block | Nothing | "Been here? Was it as listed: **Espresso machine**?" **Yes** / **No**. Only on active cafes. |
| After "Yes" | — | "Thanks." The buttons go away. |
| After "No" | — | "What was different?" with 3 buttons: **No espresso machine** (or **They have one**) · **Closed** · **Something else**. Then "Thanks", and a link "Send a correction with a source" to the existing form (`/submit/?cafe={id}`). |
| Coming back to the same cafe on the same device | — | "You answered: Yes" (or No). No buttons. |
| About page (SC-05) | "We store nothing about you" when signed out | One new line: a yes/no answer is stored with the cafe and the time, and nothing about who sent it. |

**Labels:**

| Key | EN | JA |
|---|---|---|
| `listedQuestion` | Been here? Was it as listed: {status}? | 行ったことがありますか？ 掲載どおり「{status}」でしたか？ |
| `listedYes` / `listedNo` | Yes / No | はい / いいえ |
| `listedWhat` | What was different? | 何が違いましたか？ |
| `listedReasonStatus` | No espresso machine / They have one | エスプレッソマシンがなかった / マシンがあった |
| `listedReasonClosed` | Closed | 閉店していた |
| `listedReasonOther` | Something else | その他 |
| `listedThanks` | Thanks. This helps keep the list right. | ありがとうございます。掲載情報の確認に使います。 |
| `listedSendCorrection` | Send a correction with a source | 出典つきで訂正を送る |
| `listedAnswered` | You answered: {answer} | 回答済み：{answer} |

`{status}` is the badge text from plan 08 ("Espresso machine" / "No espresso machine").

## 3. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `supabase/migrations/20261210000000_listed_answers.sql` | Table `listed_answers` (`id`, `cafe_id`, `listed_as`, `answer` yes/no, `reason` null or one of `status` / `closed` / `other`, `created_at`). No user id, no IP. RLS on; anon and signed-in people get no direct access. Function `answer_listed(cafe_id, answer, reason)`, security definer: the cafe must exist and be active; it works out `listed_as` itself from the method rows (the chain's rows for a chain store); at most 30 answers per cafe per 24 hours, extra ones are dropped. View `listed_answer_counts` (per cafe: yes, no, share, last answer), readable by admins only. | Add |
| `src/lib/listed.ts` | `LISTED_ANSWERS`, `LISTED_REASONS`, `storageKey(cafeId)`, `readAnswer(storage, cafeId)`, `saveAnswer(storage, cafeId, answer)` (pure, no Supabase) | Add |
| `src/client/listed.ts` | Draws the stored answer or the buttons; on a tap, saves to localStorage first, then loads `src/lib/supabase.ts` and calls `answer_listed`. A failed call is logged and the "Thanks" still shows. | Add |
| `src/pages/[lang]/cafe/[id].astro` | The question block after the status block, only when `cafe.status === 'active'`, with `data-listed-cafe` and the status text; imports `client/listed.ts` | Change |
| `src/i18n/strings.ts` | The EN/JA strings in §2 | Change |
| `src/pages/[lang]/about.astro` | The one line about the anonymous answer, EN and JA | Change |
| `tests/unit/listed.test.ts` | Storage key, read and save, a bad stored value is ignored | Add |
| `tests/site/listed.test.ts` | The question in EN and JA with the right status text on a machine cafe and a no-machine cafe; the correction link carries `?cafe={id}` | Add |
| `tests/db/listed.test.ts` | Anon can answer through the function; can't read or insert into the table directly; bad answer, bad reason, unknown or closed cafe refused; `listed_as` set by the database; the per-cafe cap | Add |
| `docs/prd.md` | §8 F6 (Supabase instead of GoatCounter, the reason step, the wording), §11 analytics line, §12 the metric's source, a new §21 decisions row | Change (text only) |
| `docs/why-these-features.md` | Row 9: plan 10, no analytics account needed | Change (text only) |

The existing test "load no Supabase code up front on the list and cafe pages" (`tests/site/accounts.test.ts`) must still pass: Supabase is loaded only after a tap.

## 4. Done when

*Draft for the founder to edit.*

1. When anyone opens an active cafe page, it asks "Was it as listed: {status}?" with the cafe's own status, in English and Japanese. A closed or moved cafe has no question.
2. When someone taps Yes, one row is stored with the cafe, the listed status, "yes" and the time, and nothing about the person. The page says "Thanks".
3. When someone taps No, they can pick what was different, and the page shows a link to the correction form for that cafe. The row is stored on the No tap; the reason is added if they pick one.
4. When the same device opens that cafe again, it shows the earlier answer and no buttons.
5. When someone sends an answer without the page (straight to the API), the database refuses an unknown or closed cafe, an answer other than yes/no, and a reason other than the three. It never lets anyone read the answers except an admin. (tested)
6. When more than 30 answers arrive for one cafe in 24 hours, the extra ones are not stored. (tested)
7. When the founder opens `listed_answer_counts` in the Supabase dashboard, they see yes, no and the yes share for each cafe, and can sum them for the site-wide number.
8. When the cafe page loads, no Supabase code is loaded until a button is tapped.
9. Test count before: 73 (53 + 20 DB). Test count when done: about 81 (57 + 24 DB).

## 5. Not in this plan

- GoatCounter or any other analytics, and so the other §12 metrics (weekly visits, direct visits, directions clicks). They need their own plan and a privacy decision.
- Showing the answers to visitors ("9 of 10 said yes"). Too few answers for a long time.
- An admin page for the counts. The dashboard view is enough at this size.
- Free text with an answer. It would need moderation and could hold personal data.
- Changing an answer, or one answer per person across devices.
- Changing a cafe's status because of answers. The founder still decides, from a source.

## 6. Decisions for me

1. **Where are the answers stored?**
   - (a) GoatCounter custom events, as the PRD says. Needs an account, a third-party script on every page and a new privacy notice; it is still "[verify in M1]".
   - (b) A Supabase table anyone can add to, through one database function, with no sign-in and nothing about the person.
   - (c) Supabase, signed-in people only, one answer per person per cafe (like My list).
   - Recommendation: (b). It uses what already exists, keeps the "nothing about you" promise, and (c) would get almost no answers from people standing in a cafe.
2. **How is abuse limited?**
   - (a) In the database function: the cafe must be active, and at most 30 answers per cafe per 24 hours.
   - (b) A Cloudflare Worker route in front, with a per-IP rate limit.
   - (c) Nothing for now; delete bad rows by hand.
   - Recommendation: (a). It needs no new server code and no IP, and it bounds the damage. One person can still skew one cafe within the cap, so the founder reads a sudden run of "no" as a reason to check, not as proof.
3. **What does the question ask?**
   - (a) The PRD wording, "Was it as listed?" with no status.
   - (b) The cafe's own status: "Was it as listed: Espresso machine?" (or "No espresso machine").
   - Recommendation: (b). It matches plan 08's badge, and makes the 80% metric about the espresso status, not about the address or the hours.
4. **What happens after "No"?**
   - (a) Only the link to the correction form (the PRD as written).
   - (b) One more tap for what was different (no machine / has one, closed, something else), then the link.
   - Recommendation: (b). The correction form needs a sign-in and a source, so most "no" answers would tell the founder nothing to fix.
5. **Store the status the cafe had when the answer was given?**
   - (a) Yes, `listed_as`, set by the database.
   - (b) No; read the cafe's status now.
   - Recommendation: (a). After a correction, old "no" answers would otherwise count against the new, right status.
