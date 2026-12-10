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

## 13-map-first-layout

- **What it does:** the list page is one screen, like a maps app. On a computer (900 px and wider) the list is a side panel next to the map; on a phone the map takes the top 45% and the list scrolls in its own box below it. The big headline is gone, pins are smaller, and a picked pin stays marked. The map moves with one finger and zooms with the wheel.
- **My decision:** The map has to be seen first: following other references and so on, so that it feels familiar to users.
- **What I did not expect:** If the map doesn't fill the screen and there is empty space around it, the map looks cramped.

## 06-cafes-in-db

- **What it does:** cafe data moved from four CSV files into Supabase tables, with the data rules as database constraints, and the site moved from GitHub Pages to Cloudflare Workers at espresso-japan.juha.dev. Pages read the tables when they are visited, so an admin's change shows within about a minute with no deploy. The old address redirects to the new one. The first real data is in: 5 independent cafes and 19 chain stores around the three stations.
- **My decision:** Cloudflare builds straight from the repository. I chose not to use GitHub Actions because there are no other steps before or after deploying. If that kind of work is needed later, I'll connect it. (The site isn't yet at the stage of being deployed and updated as it goes.)
- **What I did not expect:** I wanted to add a step that verifies the cafe data. But that isn't realistic, so I removed it.

## After launch: changes from the founder using the site (2026-12-11)

*Written by Claude. The quoted Korean is the founder’s own, unedited, as said while using the live site; where the founder answered a question, the answer is the second quoted line, and " / " marks a line break in the original message. The italic line is Claude’s translation, and the last line says what changed.*

1. > 필터는 왜 있어? 기획 된 거야?
   >
   > 아니 없애 필터

   *Why is there a filter? Was it planned? → No, remove the filter.*

   The list has no filter any more: Near me / By station and the count. Recorded as PRD §21 decision 6. [#26](https://github.com/underthesun7213/anyone-can-build-coffee/pull/26)

2. > 디렉션, 서제스트 어 콜렉션 이거 부분에서 밑 줄이 가운데 정렬이라고 해야하나? 스페이싱 균일 하지 않아서 좀 별로 같은데 어떪

   *On Directions / Suggest a correction, the bottom row looks centred, maybe? The spacing isn’t even, so it looks a bit off. What do you think?*

   Save and Suggest a correction split their row evenly, so both rows end at the same right edge. [#27](https://github.com/underthesun7213/anyone-can-build-coffee/pull/27)

3. > 아니 근데 에소프레소 머신을 가진 카페에 하우 투 브루 면 사용자 입장에선 뭔소리지? 느낌이라 그외 이게 있다고 알려주는 게 맞지 않아?

   *But on a cafe with an espresso machine, "How they brew" makes a user think "what does that mean?" Shouldn’t it say that there is this as well?*

   On cafes with a machine the heading is "Also brews / その他の淹れ方". [#28](https://github.com/underthesun7213/anyone-can-build-coffee/pull/28)

4. > Coffee Finder Japan (working name) 는 뭐야 그 워킹 네임잉라는 건 머야
   >
   > カフェ・エスプレッソ・イン・ジャパン

   *What is "Coffee Finder Japan (working name)"? What does "working name" mean? → Cafe Espresso in Japan (the founder gave the Japanese name).*

   The site is "Cafe Espresso in Japan / カフェ・エスプレッソ・イン・ジャパン", with no "(working name)". [#29](https://github.com/underthesun7213/anyone-can-build-coffee/pull/29)

5. > 저거 데이터 출처다 표시 어디에?

   *Where does it show the source of that data?*

   Every brewing method on a cafe page now shows its source and checked date, not only the espresso status. [#30](https://github.com/underthesun7213/anyone-can-build-coffee/pull/30)

6. > 그리고 delete my account 너무 딸깍됨. 만류하는 뭔가 있어야하지 않을까?

   *And "Delete my account" goes through with one click. Shouldn’t there be something that holds you back?*

   Deleting takes two steps: a panel says what goes, and "Delete forever" works only after you type your email. [#31](https://github.com/underthesun7213/anyone-can-build-coffee/pull/31)

7. > 글고 사인 인 후 리다이렉션 화면에 카페 탐색? 이런 걸로 보이거나 403뜬 포인트로 돌려보내야하지 않나?

   *And after signing in, shouldn’t it show something like browsing cafes, or send you back to the point where you were blocked?*

   Signing in brings you back to the page you were on; from the account page itself it goes to the list. [#31](https://github.com/underthesun7213/anyone-can-build-coffee/pull/31)

8. > 글고 사인인만 있으면 잘 이해가 안되지 않나? 보통 유아이 어케함 둘을 구분할 필요가 없으면 사인인만 잇음? or로 들어가나?
   >
   > 레퍼런스 직접 찾아와서 내게 보여줘

   *And with only "Sign in", isn’t it hard to understand? How do UIs usually do it: if the two don’t need to be told apart, is there only "Sign in"? Or do they put "or" in? → Find references yourself and show me.*

   After six live sign-in pages: "Sign in or create an account", "Continue with Google", and a line saying there is no separate sign-up. [#31](https://github.com/underthesun7213/anyone-can-build-coffee/pull/31)

9. > saved 일때 상기 카드처럼 옅은 회색으로 눌린 걸 보여주면 좋을듯

   *When it’s saved, it would be good to show it pressed in light grey, like the card above.*

   "✓ Saved" uses the status block’s grey. [#32](https://github.com/underthesun7213/anyone-can-build-coffee/pull/32)

10. > 그리고 details 파란 밑줄로 하는 거 못생김 좀 화살표 ? detail 이렇게 여는 거 어케 ui 적으로 표현하는리 레퍼 찾아봐

   *And the blue underlined "Details" is ugly. Maybe an arrow? Find references for how UIs show opening details like this.*

   After Google Maps and Apple Maps: the whole map popup is one card that links to the cafe, with a grey "→". [#32](https://github.com/underthesun7213/anyone-can-build-coffee/pull/32)

11. > 이거 버튼 위치가 이상함 레퍼 찾아서 개선해

   *The button position here is odd. Find references and improve it.*

   On My list and Send, the Sign in button sits on its own line under the sentence, as on Airbnb’s wishlist page. [#33](https://github.com/underthesun7213/anyone-can-build-coffee/pull/33)

12. > https://espresso-japan.juha.dev/en/about/ 에서 뒤로가기 가 업서

   *There’s no way back on the About page.*

   About has "← Back to the list". [#34](https://github.com/underthesun7213/anyone-can-build-coffee/pull/34)

13. > 서브미션에서 Details (what is wrong, what they brew)는 왓츠 으롱은 왜 들어간거야

   *In the submission form, why is "what is wrong" in "Details (what is wrong, what they brew)"?*

   The label follows the kind: "Details (what they brew, anything else)" for a new cafe, "What is wrong?" for a correction. [#34](https://github.com/underthesun7213/anyone-can-build-coffee/pull/34)

14. > 근데 웹사이트를 첨부해야하면, 본인이 본 거면 어떡함 / 인스타라도 찾아오라해야해? / 적어도 자유양식으로 받든지 해야하지 않나? 그리고 선택지를 고르게 -직접봄 - 인터넷에서 봄 일게 해서 인터넷에서 봣다하면 링크를 달라하든지 / 근데 그것도 리콰이어면 좀 그럴지도
   >
   > 필수로 해

   *But if a website has to be attached, what if they saw it themselves? Do we make them go and find even an Instagram post? Shouldn’t we at least take it as free text? And let them pick, "saw it in person" or "saw it online", and if online, ask for the link. Though making that required too might be a bit much. → Make it required.*

   The form asks "How do you know?": at the cafe needs no link, online needs the link. Facts on the site still need a source, so the founder finds one before publishing a tip seen at the cafe. PRD §21 decision 7. [#34](https://github.com/underthesun7213/anyone-can-build-coffee/pull/34)

15. > 저 서브미션은 어디서 볼 수 있는 거야? 우리 어드민 페이지 따로 없는디
   >
   > 수락 누르면 그럼 뭐가 되는데. 관리자는 어떤 작업 순으로 저걸 등록함 ? 걍 DB에 냅다 푸시해?
   >
   > SQL editor로 수정하기, 관리자 인터페이스 제작 뭐가 더 낫지? 내 생각엔 관리자 권한 탈취 등 (뭐 그럴일은 없겠으나) 그런거 ? 생각해보면 SQL eitor써도 될 것 같기도 하고 supabase자체가 또 인터페이스니까 걍 프로그레SQL 에 냅다 데이터 insert 하는것도 아니고

   *Where can those submissions be seen? We don’t have a separate admin page. → So what happens when you press Accept? In what order does the admin get it onto the site? Just push it straight into the DB? → Which is better, editing in the SQL editor or building an admin interface? I was thinking of things like the admin rights being stolen (not that it would happen). Thinking about it, the SQL editor might be fine, and Supabase is itself an interface, so it isn’t like inserting data straight into PostgreSQL.*

   No code change. Review stays in the account page’s admin section, and the founder’s account was added to `public.admins`. "Accept" only records the decision; the data is edited in the Supabase dashboard, as decided in plan 06 (question 4, answer (a)). Claude’s notes: use the Table Editor rather than the SQL Editor for everyday edits, turn on two-step sign-in for the admin’s Google account and the Supabase account, and build an "accept and publish" screen once submissions are regular or someone else helps review.

16. > 2번으로 해

   *Do option 2.* (Asked whether to fix the site or add a second Google account by hand, after "Continue with Google" kept signing in with the same account.)

   Sign-in always shows Google's account chooser (`prompt=select_account`). [#36](https://github.com/underthesun7213/anyone-can-build-coffee/pull/36)

17. > 1번 내가 했고 2번 3번 4번 5번 해봐 6번 내가 함

   *I did 1; you try 2, 3, 4 and 5; I'll do 6.* (The live end-to-end check: 1 was deleting an account and 6 a real phone in Japanese; 2–5 were accepting a submission, an online tip with a link, editing a pending tip, and coming back to the page after signing in.)

   Claude ran 2–5 on the live site with two signed-in browsers; all passed. The check also found that submission dates showed the UTC day ("Yes, fix it"), fixed in [#37](https://github.com/underthesun7213/anyone-can-build-coffee/pull/37). The steps are in [build-report.md §4](build-report.md#4-numbers).

18. > 테스트 제보 두 줄 지워 gg cafe 지워.

   *Delete the two test submissions. Delete GG cafe.*

   The three submissions were deleted from the live database; no submissions are left.

Still open: whether the course’s "sign-in" requirement needs email sign-in, or whether Google sign-in through Supabase Auth is enough. The founder asked: "교수가 요구한 조건 중에 로그인 기능이라는데 이메일 로그인이어야하나?" (*"One of the professor’s requirements is a sign-in feature. Does it have to be email sign-in?"*)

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

*The three weeks below were autumn break, so they are left empty (founder, 2026-12-11).*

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
| 1 | Merge #9 → #10 → #11 → #12 and deploy (done) | The live site shows the map, the new UI and PRD v0.7; plans 03–04 are on `main` |
| 2 | Turn on accounts: Supabase project, Google OAuth client (done 2026-12-11: sign-in works on espresso-japan.juha.dev) | Sign-in works on the live site (code and tests done in plan 05) |
| 5 | Architecture pass: names and dead code | No unused code; names match across data, code, CSS and tests; noted in the design doc |
| 6 | Brainstorming and the press release (done 2026-12-10) | Both in `docs/` |
| 7 | Tracker: my two lines for each plan, and the weekly journal (plan lines and SDLC table done 2026-12-10; plan 13 added 2026-12-11. Journal: the weeks of 11/16–11/30 were autumn break, so they stay empty; founder: "저널 저거 가을방학이라 ㄱㅊ", "The journal is fine, it was autumn break.") | Every plan and every week filled in, in my own words |
| 8 | Retrospective, five lines, one per SDLC stage (done 2026-12-10) | `docs/retrospective.md` |
| 9 | Presentation: the four lines at the top (problem · what it costs · the change · what gets better) | Written and in the deck |
| 10 | Real cafe data | Reviewed and swapped in for the sample data |
