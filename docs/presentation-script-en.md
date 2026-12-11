# Presentation script (English)

Status: reworked 2026-12-11 to follow the grading page · 15:00 JST, Fri 11 Dec · at least 5 minutes, then questions · aim for about 8 minutes · Korean source with sources and notes: [presentation-script.md](presentation-script.md)

- **Order, as the grading page sets it:** the four lines → 1. Problem → 2. Research → 3. Demo → 4. Question time. Every line is scored on its own, 1 to 5, so answer each ☐ below clearly at least once.
- Lines marked **(founder)** are the founder's own words, translated from Korean without changing their meaning. The other lines are Claude's draft from the project documents.
- **`[founder: …]` is for the founder to write.**
- *No real person's name or personal data on a slide or in the demo.*

---

## 0. The four lines (20 s) — scored: "Open with your four lines"

**(founder, writing page o1–o4, 2026-12-10):**
1. The problem (o1, the opening of section 1): "…Seeing that most cafes had no espresso machine, I despaired. And whenever I came across a cafe that did have one, I thought: I wish I could have known about this place in advance."
2. What it costs (o2): "To find espresso, you have to dig through the map one cafe at a time."
3. The change (o3): "You can simply see only the espresso cafes."
4. What gets better (o4): "It saves time. You can enjoy coffee from many different cafes that suit your taste."

o1 is the long opening of section 1. A one-line version for the slide is the founder's to write.

---

## 1. Problem (70 s) — scored: ☐ What is the problem? ☐ What are its consequences?

**Screen (slide 3):** a Google search capture, titled "Ask Google: the answer is drip". The search is "is espresso coffee common in japan". The AI Overview opens with "Straight espresso isn't as everyday or mainstream in Japan as drip coffee", and below it is the Reddit thread "Espresso isn't widely enjoyed in Japan?" (91 answers).

> **(founder)** Do you all like coffee? Coffee is a drink of modern life, drunk all over the world. Measured in raw beans, the world uses about twice as much coffee as cocoa, the bean chocolate is made from. With a market that big, people's tastes differ. Personally, I like an Americano: a strong espresso with water, where you can taste the coffee oils. And I don't really like Starbucks, because it only tastes bitter.
>
> **(founder)** I have lived in Japan for about a year now, and what I've noticed is that Japan loves very bitter drip coffee. Seeing that most cafes had no espresso machine, I despaired. And whenever I came across a cafe that did have one, I thought: I wish I could have known about this place in advance.
>
> Ask Google whether espresso is common in Japan, and its first answer says straight espresso isn't as everyday here as drip coffee. The top results are Reddit threads: "Espresso isn't widely enjoyed in Japan?", and an Italian writing about drinking espresso in Japan.
>
> We also took a quick look at 36 independent cafes in three busy Tokyo areas, Shibuya, Omotesando and Harajuku, with AI reading their websites, menus and articles. For about 20 of them, 56%, web pages alone could not tell us whether there is a machine.
>
> You can find out by scrolling through each cafe's photos on Google Maps. But you have to do that for every single cafe. This site does that work in advance.

**If asked:** the same AI Overview also says espresso drinks and specialty espresso bars are easy to find in big cities. That is the point: good places exist, but you don't know which ones. Slide 4 says the same.

**Say the consequence plainly:** So someone who wants espresso either scrolls through photos for every cafe, or walks into a drip-only cafe and walks out again.

---

## 2. Research (2 min 30 s) — scored: ☐ What did you look at, and why this solution? ☐ How did research shape it? ☐ How did you choose the technologies?

### 2-1. What we looked at, and why this solution (60 s)

**Screen:** one cafe page: the status badge, the source link, the checked date.

> Each cafe answers one question: is there an espresso machine? Instead of star ratings, we show that answer, where we checked it, and when.
>
> We count espresso-based coffee. Even if the menu doesn't say "espresso", an Americano or a lungo from a machine counts. So Lawson is a yes, and FamilyMart and 7-Eleven, which use drip machines, are a no.
>
> **(founder)** Why espresso-based coffee and not just espresso? Because there are many more kinds of coffee made on an espresso base than espresso itself, and people drink them much more.
>
> **(founder)** Cafes without a machine are hidden from the list, not deleted. At this early stage there's no need to delete them as unneeded when we can simply hide them. There's no image data and the set is small, so it costs nothing to keep them.

**Screen:** two columns. "We have evidence" / "Not yet".

| We have evidence | Not yet |
|---|---|
| About 20 of 36 cafes: no machine answer from web pages | 0 of 3 interviewees rated the pain 4 or more |
| Reddit post: about 4× the comments of a normal post (first 3 days) | 0 requests for a list or a site |

> We confirmed that the information is scattered. We have not confirmed that it really hurts. All three people we interviewed said it wasn't a big problem, or described no problem, and none of them drinks espresso often.
>
> On the other hand, a question we posted on r/coffeejp, "Which chains actually serve espresso?", got 13 comments from 11 people in three days. That is about four times the comments a normal post there gets in its first three days, more than 85 of the last 90 posts. But it got few upvotes, and nobody asked for a list.
>
> **(founder)** Coffee is a matter of taste, and espresso is just one kind of it. I think people probably don't go as far as suffering over it. I myself use a moka pot or a French press to make strong coffee where I can enjoy the coffee oils.

**Competition (keep it under 30 s):**

**Screen:** left, Ask Maps answers ("Shibuya 6, Omotesando 5, Harajuku 5 · chains 0"); right, our map with 40 cafes on one screen.

> On Google Maps you sometimes find the answer by digging through reviews and photos. Tabelog has no espresso filter. On Instagram you only know if a machine happens to be in a photo. The only site that answers the machine question directly is Good Coffee, a specialty site that even names the machine model, but it has no dates and is only in Japanese.
>
> The biggest threat is Google's Ask Maps, available in Japan in English since August. We tested it, and it was accurate: all 5 answers we could check were right. The difference is how it works. Ask about a station and you get 5 or 6 cafes, all specialty cafes. Not one of the 12 Doutor or 7 Tully's stores with machines in this area appeared. And the answers have no dates.
>
> **(founder)** The difference of my app is browsing. With Ask Maps, you have to ask every single time.
>
> **(founder)** With Ask Maps, you can't browse many cafes on a map at a glance. It's like the difference between a filter and a question in plain language, the same way a chat interface can't replace a map. An answer that gives you recommendations, or part of the results, is not the same as a filter.

**Market size (one line; more only if asked):**

**Screen:** funnel. 42.68 M → 7.21 M → 6.35 M (about 122,000 a week) · plus about 162,000 residents.

> In 2025, 42.68 million people visited Japan. 7.21 million came from ten countries we define as espresso cultures, and about 6.35 million of them visited Tokyo. That's about 122,000 a week. About 162,000 people from the same ten countries also live in Japan.
>
> Our first goal is 100 visits a week by month three, less than 0.1% of that. These numbers are a ceiling, not demand.

**Small print on screen:** "Espresso cultures" is our own list: Australia, New Zealand, UK, Ireland, France, Germany, Italy, Spain, USA, Canada. The Tokyo figure covers 8 of them.

### 2-2. How research changed the solution (50 s)

**Screen:** "At first" on the left, "Now" on the right, one line of evidence each.

| At first | What research or using it showed | Now | Where |
|---|---|---|---|
| Semi-automatic, fully automatic, manual, even models | Web pages rarely say; what matters is "can I drink it here?" | **Is there a machine? Only that** | Plan 08, tracker 04 and 08 |
| "Espresso" had to be on the menu | Most people drink an Americano or a lungo | **Espresso-based coffee counts** (Lawson: yes) | PRD §21 decision 5 |
| Map as a block mid-page | Ask Maps needs a question every time and gives 5–6 cafes; the difference is browsing | **Map first**, list beside or below | Plan 13, tracker 13 |
| A filter | With only machine cafes listed, it had nothing to do | **Filter removed** | PRD §21 decision 6 |
| Tips needed a source link | Someone who saw it at the cafe has no link | **"At the cafe / online"**; online needs the link | PRD §21 decision 7 |
| Static site (GitHub Pages + CSV) | Sign-in and managing data didn't fit CSV files | **Database + Cloudflare** | Tracker 01, ADR-0009 |

> At first we tried to tell machine types apart. Web pages rarely said, and what people care about is one thing: can I get espresso here? Testing Google's Ask Maps showed the difference isn't accuracy, it's browsing, so the map became the first screen. After launch, using the site myself, I removed the filter and started taking tips from people who saw it in person.

### 2-3. How we chose the technologies (40 s)

| What | Why | Alternative, and why not | Where |
|---|---|---|---|
| **Astro**, plain TypeScript, no UI framework | Pages are mostly text and lists; one codebase makes both languages | React and similar: heavy for this size | ADR-0005 |
| **Leaflet + OpenStreetMap** | Free, no key, just keep the attribution | Google Maps API: cost and key management | ADR-0007, tracker 03 |
| **Supabase** (Postgres, sign-in, row-level security) | Sign-in, a database and "you only see your own data" in one place, on the free plan | Our own server: too much security work for one person | ADR-0008 |
| **Cloudflare Workers** | Pages read the database when opened, so an admin's edit shows in 1–2 minutes with no deploy; on our own domain | GitHub Pages: static, so every edit needs a rebuild | ADR-0009, tracker 06 |

> It's run by one person, so there were two rules: it shouldn't cost money, and I shouldn't have to write security myself. Sign-in and permissions go to Supabase's row-level security, and the map is free OpenStreetMap. It began as a static site on GitHub Pages; when sign-in and data management came in, it moved to a database and Cloudflare.

---

## 3. Demo (2 min 30 s) — scored: ☐ Live, at the public address ☐ Key features ☐ What was difficult

**Before (founder's decision, 2026-12-11):** "I'll use screenshots for the account page. And I'll open three browsers: two each signed in, and one to show pressing the sign-in button."

- **Browser A (signed in):** save → "✓ Saved" → My list; send a tip.
- **Browser B (signed in as another account):** B's My list doesn't have what A saved (sent tips are listed on the account page, so those go in the screenshot), so each user sees only their own data (row-level security). This shows the grading line "each user sees only their own data" on screen.
- **Browser C (signed out):** press "Sign in" on My list or Send. Use a **private window** with no Google account signed in: Google then shows only an email box, with no email on screen. In a normal window Google's chooser lists the signed-in emails. Stop there without typing.
- **Account page as a screenshot:** the admin review section, with the "Signed in as (email)" line cropped or covered. The review list doesn't show submitters' emails.
- Before the talk, check the saved lists and submissions are clean (0 submissions now). Screenshots as a backup if the Wi-Fi fails.

**Order:**
1. List and map: 40 cafes with a machine, 3 stations. The map comes first.
2. A pin → its card; the whole card links to the cafe.
3. Near me / By station.
4. A cafe page: status badge, source link, checked date; other brewing methods have sources too.
5. Save to My list → grey "✓ Saved" → My list.
6. Send a correction → "How do you know?": at the cafe (no link) / online (link required).
7. (Optional) Admin review on the account page: accept or reject.
8. Switch EN ↔ JA.

**Key features, said while showing them:**
- One answer per cafe, with a source and a checked date.
- Browse on the map first: the whole area, chains included.
- Only signed-in people save and send tips, and each sees only their own (row-level security).
- Two languages, same address structure.

> There are 41 cafes in the database. The one without a machine is hidden from the list, not deleted. Eleven of them were added after Ask Maps suggested them, each confirmed from its Google Maps photos. The five chains (Tully's, Doutor, Lawson, FamilyMart and 7-Eleven) are answered once for the whole chain. A submission doesn't go live until an admin reviews it.

### What was difficult (40 s)

**(founder, 2026-12-11):** "Design. I had to look at a lot of references."

**Examples (Claude's summary, from the tracker and PRs):**
- Map-first layout, from maps apps (plan 13; tracker 13: a map with empty space around it looks cramped).
- Map pin card, from Google Maps and Apple Maps: the blue underlined "Details" became a whole-card link with a grey "→" (PR #32).
- The sign-in button under the sentence, from Airbnb's wishlist (PR #33).
- "Saved" shown as a light grey pressed state (PR #32).

**Other candidates, if asked:**

1. **Checking the data:** I wanted a step that verifies cafe data automatically, but it wasn't realistic, so I dropped it (tracker 06). Instead every fact carries a source link and a checked date.
2. **The map:** blocking touch on the map to protect page scrolling was more annoying (tracker 03), and a map that doesn't fill the screen looked cramped (tracker 13). It became the map-first layout.
3. **Real sign-in:** signing in on the live site found a localhost redirect, a header that still said "Sign in" after Google, no account chooser, and submission dates a day early. The automated tests use a stand-in sign-in, so two signed-in browsers found these, and they were fixed (build report §4).

The founder says the line above in their own words, 30 s.

---

## 4. Question time — scored: ☐ Questions from students and the teacher ☐ At least one technical question

### Technical questions

| Question | Answer |
|---|---|
| How can't I see someone else's saved cafes or submissions? | Row-level security in the database. The saved-cafes and submissions tables only let you read and write rows where `user_id = auth.uid()`. The key in the browser is public by design, so the security is RLS, not the key. Only admins read every submission. 21 database tests check this against a real database. |
| How does sign-in work? | Supabase Auth handles Google sign-in with PKCE: the browser swaps the code Google returns for a session. Only return addresses registered in Supabase are allowed. Google's account chooser always shows. |
| When an admin edits data, how does it reach the site? | When a page opens, a Cloudflare Worker reads the database and keeps the result for 60 seconds, so edits show within 1–2 minutes with no deploy. |
| Where is input checked? | Twice. The form says what's missing, and if the form is skipped, CHECK constraints in the database reject it (lengths, http(s) links only, status values). Text from the database goes on the page with textContent, so it can't run as HTML. |
| Where are the secrets? | Not in the code. Only the Supabase address and public key come in through environment variables; the service-role key is never in the site, and a test checks that. Cloudflare serves HTTPS. |
| Personal data (APPI)? | Only the Google email and an account id, saved cafes and sent submissions. The About page says what, why, where (Supabase, Sydney region), how long and how to delete; deleting the account takes two steps. |
| Tests? (not in the talk; only if asked) | Before building each feature, I wrote down when it counts as done, and every one of those lines got an automated test. They run on every pull request. This is not strict TDD (writing a failing test first). If asked for numbers: 103, with 58 site and unit, 21 against a real database, 24 in real browsers. Real Google sign-in and the real database were checked by hand with two browsers, which found 4 bugs, now fixed. |
| Does accepting a submission publish it? | No. Accepting records the decision; the admin checks the source and edits the data in the Supabase dashboard. If tips grow, the next step is a compare-and-approve screen (plan 07). |

### Running cost — scored under Overall

> For one person at this size, under a dollar a month. Supabase is on the free plan, Cloudflare Workers within its free allowance, and the map is free OpenStreetMap. The only cost is the domain: the site uses a subdomain of a domain I already rent for my personal website, about 20,000 won a year. The catch: a free Supabase project pauses after a week without activity.

**(founder, 2026-12-11):** "I pay about 20,000 won a year, and the site uses a subdomain. I rented it mainly for my personal website, so it's safe to put it at under a dollar a month (since I'm using one I had already rented)."

### Product and market questions

| Question | Answer |
|---|---|
| Can't you just ask ChatGPT or Google? | Ask Maps was accurate: all 5 answers we could check were right. The difference is browsing. There, you ask every time and get 5–6 specialty cafes. Here, you open the map and see the whole area, chains included, with a checked date. |
| Can't you just look at Google photos? | Yes. That's how we added 11 cafes. The problem is you have to scroll through photos for every cafe. This site does it once and adds a date. |
| Is it really a painful problem? | Not yet, from the interviews. We confirmed the information is scattered. Next, we'd interview people who drink espresso almost daily. |
| How do you keep the data right? | Every cafe has a source and a checked date. Submissions go live only after admin review. |
| When would you stop? | Under 20 visits a week at month three, or if Google Maps or Tabelog adds a machine filter. |
| How will people find it? | Our launch community is Reddit's r/coffeejp. We first posted only a question, with no link, to measure the reaction. The goal is 100 visits a week by month three; below 20 a week, we stop. |
| Business model? | None for now. It's an undergraduate side project; if running costs appear, we'll consider ads then. |
| Why Shibuya, Omotesando and Harajuku? | **(Claude draft; replace with the founder's own reason)** One person checks every cafe, so I started small on purpose: three stations you can walk between, with 8 or more independent cafes each (plus 12 Doutor and 7 Tully's stores). It is also one of the busiest parts of Tokyo: JR Shibuya station averages 324,414 boardings a day, 5th of all JR East stations (FY2024; boardings only, not people getting off). Sources: PRD §13, `cafe-data/README.md`, [JR East passengers by station, FY2024](https://www.jreast.co.jp/company/data/passenger/). |

### What we learned (if asked)

> **(founder)** Looking back, I should have focused more on online communities and interviews. I would interview people who like coffee from the start. This isn't a survey of how people see coffee, so I think it's fine to choose who to ask that way. Reddit turned out to be much better at commenting than I expected, so I could have gathered many more opinions and much more information from Reddit and other communities.
>
> **(founder)** Next: expand nationwide, add a page introducing Japan's coffee culture, and add images, which we left out for now because of copyright and similar issues.
