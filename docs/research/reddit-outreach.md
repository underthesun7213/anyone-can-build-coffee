# Reddit 의견 수집 계획

Status: 초안 (게시 전) · 작성일: 2026-12-04 · 게시는 창업자가 직접, 초안을 승인한 뒤에

이 노트는 Reddit 커피·도쿄 커뮤니티에 이 프로젝트에 대한 의견을 묻기 위한 계획이다. 어디에 올릴지, 무엇을 물을지, 게시글 초안, 댓글에 답하는 법, 받은 답을 저장소에 기록하는 법을 담았다.

> **규칙 확인 상태 (중요).** 이번 조사에서 reddit.com 페이지는 **하나도 직접 열지 못했다.** 이 환경에서 reddit.com과 old.reddit.com은 브라우저와 웹 가져오기 모두 막혀 있었다. 아래 규칙은 웹 검색 결과에 나온 **제3자 미러(Redlib 등)와 요약 사이트의 내용**이라, 지금 규칙과 다를 수 있다. **글을 올리기 전에 각 서브레딧의 사이드바, Rules, 고정 글을 직접 읽고 표의 "직접 확인" 칸을 채울 것.** 카르마·계정 나이 제한과 추천 요일·시간은 어느 곳에서도 확인하지 못했다.

---

## 1. 무엇을 알고 싶은가

PRD v0.6의 열린 질문 가운데 Reddit 답으로 판단에 도움이 되는 것만 고른다.

| # | 질문 | 연결되는 결정 |
|---|---|---|
| Q1 | 커피 좋아하는 사람이 "에스프레소 상태"(세미오토 / 풀오토 / 머신 없음) 목록을 Google 지도 대신, 또는 함께 쓰겠는가? 지금은 어떻게 찾는가? | PRD §2 문제 근거, §14 go rule, [google-ask-maps.md](google-ask-maps.md) |
| Q2 | 세미오토와 풀오토의 구분이 그들에게 의미가 있는가? 가게를 고르는 기준이 되는가? | §5 분류, §14 테스트 2 ("80% 이상이 같은 상태면") |
| Q3 | 시부야·오모테산도·하라주쿠에서 추가해야 할 카페는? | §13 출시 지역 25–30곳, 데이터 수집 |
| Q4 | 여행자와 거주자는 카페를 어떻게 다르게 찾는가? (역 기준 / 내 위치 / 지도 / 리스트) | §8 F1 정렬, §3 사용자 |
| Q5 | 출처와 확인 날짜를 보면 더 믿는가? 무엇이 있으면 믿는가? | §6 출처 정책, Ask Maps와의 차별점 |

**묻지 않는 것:** 이름 후보(§14 테스트 4는 인터뷰에서), 수익화, 디자인 취향 일반론.

### 미리 생각해 둘 두 가지

1. **PRD와의 충돌.** PRD §14는 인터뷰 대상자를 "출시할 커뮤니티에서 모집하지 말라"고 하고, §16은 영어권 성장 채널로 Reddit을 꼽는다. 지금 r/Coffee·r/espresso에 링크를 올리면 나중의 출시 글이 "또 그 사람"이 될 수 있다. 그래서 이 계획은 **커피 커뮤니티에는 링크 없이 질문만**, 링크는 프로젝트 피드백이 허용되는 곳(r/SideProject, r/webdev)에만 두는 쪽을 권한다. 출시 커뮤니티를 어디로 할지는 창업자가 정한다.
2. **사이트가 아직 샘플 데이터다.** UI도 다른 세션에서 다시 만드는 중이다. 링크를 보여 주면 "데이터가 틀렸다"는 답만 받을 수 있다. 링크를 넣는 글은 **새 UI가 머지되고, 적어도 일부 카페가 실제 데이터로 바뀐 뒤**에 올리고, 본문에 "sample data"라고 분명히 쓴다.

또 하나: 사이트 주소에 GitHub 계정 이름이 들어 있다. 이 계정 이름이 Reddit 계정과 연결되어도 괜찮은지 미리 정할 것.

---

## 2. 서브레딧 후보

"직접 확인" 칸은 비워 두었다. 올리기 전에 창업자가 채운다.

| 서브레딧 | 맞는 정도 | 자기 홍보 규칙 (검색으로 본 내용, 미확인) | 피드백 글·링크 | 플레어 | 카르마·계정 나이 | 직접 확인 |
|---|---|---|---|---|---|---|
| r/coffeejp | **주제는 딱 맞지만 조용함.** 2024년 5월 생성. 사이드바 기준 주간 방문자 약 1.4천, 주간 기여(글+댓글) 21. 피드 대부분이 모더레이터 한 명(도쿄 거주 에스프레소 애호가)의 글. 최근 글(2026-11)에는 댓글 약 30개가 달림 → 답은 오지만 많지 않음 | 사이드바에 **규칙 목록이 보이지 않음** (창업자가 복사한 페이지 기준). 모더레이터 1명 | 규칙이 없으니 모더레이터에게 먼저 묻는 게 안전 | 없어 보임 (사용자 플레어 "Resident"만 있음) | 표시 없음 | ☐ |
| r/espresso | **높음.** 세미오토 vs 풀오토를 가장 잘 아는 사람들 (Q2) | 홍보성 글은 **일요일에만**, "Self-Promotion Sundays" 플레어로. 다른 요일에는 삭제. 링크만 있는 글은 안 되고 본문이 필요하다는 2023년 모드 글이 있음 | 일요일에 플레어를 달면 링크 가능해 보임 | **모든 글에 플레어 필수.** 토론용은 "General Coffee Chat" 같은 플레어가 있다고 함 | 확인 못 함 | ☐ |
| r/Coffee | **높음.** 규모가 크고 일본 여행 커피 질문이 자주 나옴 (Q1, Q5) | "팔거나 홍보하지 말 것". 홍보는 지정 스레드에서만. 모드 스레드에 **"r/Coffee 회원 설문이나 사업 아이디어 반응 떠보기 금지"** 문구가 있음. 헷갈리면 **먼저 모드에게 물어보라**고 함 | 독립 글로 링크는 위험. 매일 "Daily Questions" 스레드가 있음 (홍보보다 답에 힘을 쓰라는 조건) | 확인 못 함 | 확인 못 함. 일부 스레드는 "비홍보 활동 이력"을 요구 | ☐ |
| r/Tokyo | **중간~높음.** 거주자와 여행자가 섞여 있음 (Q3, Q4) | 확인 못 함. 주간 추천 스레드가 있다는 검색 결과만 있음 | 링크 허용 여부 모름 → **링크 없이** 질문 | 확인 못 함 | 확인 못 함 | ☐ |
| r/JapanTravel | 중간. 여행자의 찾는 방식 (Q4) | **자기 홍보 금지** (블로그·영상·SNS 링크 포함, 위반 시 차단 가능) | 링크 금지. 질문 글도 형식 규칙이 엄격할 수 있음 | 확인 못 함 | 확인 못 함 | ☐ |
| r/JapanTravelTips | 중간 | r/JapanTravel보다 더 엄격. 자기 글·블로그·어떤 형태의 홍보도 금지 | 링크 금지 | 확인 못 함 | 확인 못 함 | ☐ |
| r/japanlife | 낮음~중간. 거주자 (Q4) | 자기 홍보와 블로그·SNS 링크 금지 | 독립 글은 피하고, 주말 스레드 등에 댓글로만 | 확인 못 함 | 확인 못 함 | ☐ |
| r/SideProject | 중간. 커피 사람은 적지만 **링크가 허용되는 곳**. 제품 구성·첫인상 (Q5) | 사이드 프로젝트 공유와 피드백이 목적인 곳. 2026년에 규칙을 새로 정했다는 제3자 글이 있음 (광고성 "여정 글"은 삭제) | 링크 가능해 보임 | 2026년 새 플레어가 있다고 함. 정확한 목록 미확인 | 확인 못 함 | ☐ |
| r/webdev | 낮음~중간. UI·지도·이중 언어 구현 피드백 | 프로젝트 공유는 **토요일 "Showoff Saturday"에만**. 광고처럼 보이면 무료 프로젝트도 삭제된 사례 있음 | 토요일에만 링크 가능 | Showoff Saturday 플레어로 보임 (미확인) | 확인 못 함 | ☐ |
| 일본어 서브레딧 | — | 일본어 커피·카페 서브레딧은 **찾지 못했다.** r/newsokur 같은 일본어 종합 서브레딧이 있다고 알려져 있지만 규칙을 확인하지 못했다 | — | — | — | ☐ |

**참고한 검색 결과 (모두 제3자 사이트):**
r/espresso 플레어·자기 홍보 규칙 미러([1](https://cal1.lr.ggtyler.dev/r/espresso/wiki/rules/flairs), [2](https://cal1.lr.ggtyler.dev/r/espresso/comments/14ohml6/welcome_to_selfpromotion_sundays)),
r/Coffee 위키·주간 스레드 미러([1](https://lr.in.psf.lt/r/Coffee/wiki), [2](https://pol1.lr.ggtyler.dev/r/Coffee/wiki/weekly)),
r/JapanTravel 규칙 미러([1](https://redlib.astrial.org/r/JapanTravel/wiki/rules)),
r/JapanTravelTips 미러([1](https://redlib.astrial.org/r/JapanTravelTips)),
r/japanlife 미러([1](https://reddit.sudovanilla.org/r/japanlife)),
r/webdev 요약([1](https://r-weld.vercel.app/r/webdev), [2](https://yomotherboard.com/answer/answer-to-why-was-my-free-front-end-website-removed-from-showoff-saturday/)),
r/SideProject 소개([1](https://thehiveindex.com/communities/r-sideproject)).

### 고른 곳과 순서 (제안)

1. **r/Coffee — 모드에게 먼저 묻기** (아래 초안 A0). 허락이 나면 글 A, 아니면 Daily Questions 스레드에 짧은 질문.
2. **r/espresso — 일요일, Self-Promotion Sundays 플레어** (초안 B). Q2(세미 vs 풀오토)에 가장 좋은 답이 나올 곳.
3. **r/Tokyo — 링크 없는 질문** (초안 C). Q3(추가할 카페)와 Q4.
4. **r/SideProject** (초안 D)와 **r/webdev Showoff Saturday** (초안 E) — 새 UI와 실제 데이터가 들어간 뒤.
5. **r/coffeejp — 부담 없는 보조 채널** (초안 A2). 활동이 적어 많은 답은 기대하기 어렵다(2026-12-04 창업자가 피드를 끝까지 확인). 대신 위험이 낮아 문구를 미리 시험해 보기 좋다. 규칙 목록이 없으니 모더레이터에게 먼저 짧게 물어본다. 이 모더레이터는 도쿄에 사는 에스프레소 애호가라 **M0 인터뷰 후보**로도 볼 만하다 (PRD §14 테스트 1. 연락은 창업자가 직접).
6. r/JapanTravel·r/japanlife는 독립 글을 올리지 않는다. 비슷한 질문 글에 도움이 되는 댓글을 다는 정도만 (링크 없이).

한 번에 여러 곳에 같은 날 올리지 말 것. 한 곳에 올리고 1주쯤 답을 모은 뒤 다음 곳으로 간다. 같은 글을 여러 서브레딧에 그대로 올리면 스팸으로 보일 수 있다.

---

## 3. 게시글 초안

모두 200단어 이하. 숫자는 넣지 않았다(아직 측정한 것이 없으므로). 이름이나 개인 정보는 넣지 않는다.

**용어 (2026-12-04 수정):** 6절에서 본 대로 Reddit에서는 "semi-automatic / fully automatic"이라는 말을 쓰지 않는다. 그래서 초안은 이렇게 풀어 쓴다.

| PRD 코드 | 초안 영어 | 초안 일본어 |
|---|---|---|
| `espresso_semi` | espresso pulled by a barista | バリスタが淹れるエスプレッソ |
| `espresso_auto` | push-button (automatic) machine | ボタン式の全自動マシン |
| `espresso_none` | no espresso, drip only | エスプレッソなし（ドリップのみ） |

Q2는 "이 구분이 중요한가, 아니면 로스팅이나 스페셜티 vs 체인이 더 중요한가"로 묻는다.

### A0. r/Coffee 모드에게 보내는 메시지 (Modmail)

**Subject:** Is a non-commercial "where to find espresso in Tokyo" question OK here?

> Hi mods — I'm a student building a small, free, non-commercial list of cafes in Shibuya / Omotesando / Harajuku that notes whether each one has espresso pulled by a barista, espresso from a push-button machine, or drip only. No ads, nothing for sale.
>
> Before I build more, I'd like to ask r/Coffee how people actually find this kind of info and whether that distinction matters to them. I don't need to post a link. Would a discussion post like that be OK, or would you prefer I use the daily thread? Happy to follow whatever you say. Thanks!

### A. r/Coffee (모드 허락 뒤, 링크 없음)

**Title:** When you're in a new city, how do you find out if a cafe actually pulls espresso by hand?

> I'm working on a free hobby project in Tokyo (no ads, nothing to sell) and want to check whether the problem is real before I go further.
>
> My own habit: I want espresso pulled by a barista, and in Shibuya/Harajuku I end up digging through maps, Instagram and reviews to work out whether a place does that, uses a push-button machine, or only does drip. It takes me longer than it should.
>
> Questions for you:
>
> 1. How do you find this out today? Google Maps photos, Instagram, just walk in?
> 2. Does barista-pulled vs push-button actually change where you go? Or do roast style and specialty-vs-chain matter more?
> 3. Would a list that shows which type each cafe uses — with the source and the date it was checked — be useful, or would you still just use Maps?
>
> Honest "no, I wouldn't use it" answers help too.

**링크:** 넣지 않는다. 댓글에서 링크를 달라고 하면 그때 "sample data라 아직 부족하다"는 말과 함께 한 번만.

### A2. r/coffeejp (링크 없음)

**Title:** Visitors and residents: how do you find cafes in Tokyo where a barista actually pulls the espresso?

> Drip is the default in Japan, and from threads here it sounds like good espresso is out there but you have to hunt for it. I'm a student working on a free hobby list (no ads) for Shibuya, Omotesando and Harajuku that notes whether each cafe has barista-pulled espresso, a push-button machine, or drip only, with a source and date for each.
>
> Before going further, I'd love to hear from you:
>
> 1. How do you find espresso spots now? Asking baristas, Google Maps, this sub, just walking around?
> 2. Is "barista vs push-button machine" a useful split, or do roast style and specialty-vs-chain tell you more?
> 3. Any cafes in those three areas you'd add?
>
> Honest "I wouldn't use it" answers are just as useful.

**링크:** 넣지 않는다. 사이드바 규칙을 확인한 뒤 결정.

### B. r/espresso (일요일, Self-Promotion Sundays 플레어)

**Title:** Free hobby map of Tokyo cafes: barista-pulled espresso, push-button machine, or drip only — is that split useful?

> I'm a student making a free, non-commercial site that lists cafes in Shibuya, Omotesando and Harajuku by one thing: is the espresso pulled by a barista (including lever machines), made on a push-button automatic machine, or not served at all? Each entry shows where the info came from and when it was checked. I don't record brands or models.
>
> The data is still mostly sample data, so please don't judge the cafes yet. What I'd like to know:
>
> - When you travel, does barista-pulled vs push-button decide where you go, or is roast style the bigger factor?
> - Is "type of machine" something you can reliably tell from photos or menus, or does it need a visit?
> - Which cafes in those three areas would you add?
>
> Link: https://underthesun7213.github.io/anyone-can-build-coffee/
>
> No ads, no sign-up. Critical feedback welcome.

**링크:** 일요일 플레어 규칙이 확인되면 넣는다. 확인이 안 되면 링크 줄을 빼고 올린다.

### C. r/Tokyo (링크 없음)

**Title:** Coffee people in Tokyo: which Shibuya / Omotesando / Harajuku cafes make espresso on a real machine?

> I'm putting together a free list (hobby project, no ads) of cafes around Shibuya, Omotesando and Harajuku, sorted by whether a barista pulls the espresso, it comes from a push-button machine, or they serve drip only. I'd like it to cover places locals actually go, not just the ones that show up first on Google.
>
> Two questions:
>
> 1. Which cafes in those areas would you add — especially small ones that are easy to miss?
> 2. How do you usually pick a cafe when you're out: by station, by what's near you right now, from a saved list, or something else? I'm curious whether people who live here search differently from visitors.
>
> Thanks — any recommendations welcome, even if they're drip-only kissaten.

**링크:** 넣지 않는다 (규칙 미확인).

### D. r/SideProject (새 UI + 일부 실제 데이터 뒤, 링크 있음)

**Title:** I'm building a bilingual (EN/JA) list of Tokyo cafes by espresso machine type — would you trust it over Google Maps?

> What it is: a static site listing cafes in Shibuya, Omotesando and Harajuku by how they make espresso — pulled by a barista, from a push-button machine, or not at all (drip only). There's a map, a chain guide (what to expect at Doutor, Tully's and so on), and every fact shows its source and the date it was checked. English and Japanese.
>
> Why: I want espresso pulled by a barista, and finding out which cafes do that took me far too long.
>
> Where it is: early. Some entries are still sample data. Free, no ads, no accounts.
>
> What I'd like feedback on:
>
> - Is "source + checked date" on each fact enough to make you trust it?
> - Is the idea clear within a few seconds of opening the page?
> - Anything confusing on a phone?
>
> https://underthesun7213.github.io/anyone-can-build-coffee/

### E. r/webdev Showoff Saturday (토요일, 링크 있음)

**Title:** [Showoff Saturday] Static Astro site: EN/JA cafe list with a Leaflet/OSM map, built from CSVs

> A small hobby project: a bilingual (English / Japanese) static site, built with Astro and hosted on GitHub Pages, that lists cafes in three Tokyo neighbourhoods by espresso machine type. Data lives in CSV files and is validated at build time; the map is Leaflet with OpenStreetMap tiles.
>
> I'd value feedback on:
>
> - The map + list layout on a phone (map above, list below)
> - How the EN / JA switch feels
> - Anything that's slow or breaks without JavaScript
>
> Still early, with some sample data. No ads, no tracking cookies.
>
> https://underthesun7213.github.io/anyone-can-build-coffee/

(실제 기술 구성은 올리기 전에 저장소와 맞는지 다시 볼 것. 쿠키 없는 분석 도구를 아직 넣지 않았다면 "no tracking cookies"는 그대로 맞다.)

### G. 체인 질문 (짧은 레딧체, 링크 없음)

**어디에:** r/JapanTravelTips (`Question` 플레어. 붙여 넣은 스레드에서 이 플레어를 확인함)가 1순위. 여행자가 실제로 궁금해할 질문이고, 링크·홍보가 없어 규칙에 걸릴 부분이 적다. r/coffeejp나 r/Tokyo에도 맞는다. 한 번에 한 곳만.

**왜:** 체인 가이드(F9)의 데이터 확인, 특히 **확신이 낮은 체인**(Veloce, Pronto, Saint Marc, Café de Crié)을 사람들에게 바로잡아 달라고 하는 것. 근거는 [chains.md](chains.md) 표.

**Title:** Which coffee chains in Japan actually do espresso? (Doutor, Tully's, Komeda, etc.)

> Sometimes I just want an espresso or an americano, not drip, and I'm trying to figure out which chains are worth walking into. Here's what I've pieced together from menus and articles so far — please correct me:
>
> - **Tully's, Excelsior, Blue Bottle:** barista-made espresso
> - **Starbucks:** automatic machines (Reserve stores aside)
> - **Doutor:** mostly machine drip. Some stores do lattes, but no straight espresso or americano?
> - **Komeda, Hoshino, Ueshima, Renoir:** drip only
> - **No idea:** Veloce, Pronto, Saint Marc, Café de Crié
>
> Anything wrong here, or a chain I'm missing? And which one do you actually go to when you need a decent shot early in the morning?

(약 110단어)

**짧은 버전 (창업자 선택, 2026-12-04):** 정리한 목록은 빼고, 아는 것 두 가지만 말한 뒤 묻는다.

**Title:** Which coffee chains in Japan actually serve espresso?

> When I want an espresso or an americano instead of drip, I never know which chain to walk into. All I know is that Tully's makes espresso and Doutor seems to be mostly drip.
>
> What about the others — Starbucks, Komeda, Excelsior, Veloce, Pronto, Saint Marc and so on? Which ones actually make espresso, and which are drip only?
>
> Also, which one do you go to when you need a decent shot?

**쓰는 법**
- 본문의 내용은 모두 [chains.md](chains.md) 표에 있는 것만 넣었다. 확신 "낮음"인 체인은 일부러 "No idea"에 넣어 답을 끌어낸다.
- "왜 물어보냐"는 댓글이 오면 솔직하게: "I'm putting together a small free guide for this. Happy to share once it has real data." 링크는 그 뒤에, 물어보는 경우에만.
- 답에서 체인별 정정이 나오면, 댓글 링크와 날짜를 적어 두고 체인 공식 메뉴로 다시 확인한 뒤에만 `data/chains.csv`에 반영한다 (5절 체크리스트).
- 마지막 질문(아침 일찍)은 6절에서 본 "개인 카페는 9–10시에 연다"는 불만에서 나왔다. 체인 가이드에 영업 시작 시간을 넣을지 판단하는 데 쓴다.

### F. 일본어 초안 (예비용)

맞는 일본어 서브레딧을 찾지 못했다. 규칙을 확인한 일본어 커뮤니티가 생기면 쓰고, 아니면 PRD §16의 X·Threads 글에 다시 쓸 수 있다.

**タイトル:** 渋谷・表参道・原宿で、バリスタがエスプレッソを淹れてくれるカフェを教えてください

> 趣味で、渋谷・表参道・原宿のカフェを「エスプレッソをどう淹れているか」（バリスタが淹れる／ボタン式の全自動マシン／エスプレッソなし＝ドリップのみ）で探せる無料のリストを作っています。広告も会員登録もありません。
>
> まだ作り始めたばかりなので、先に教えてほしいことがあります。
>
> 1. カフェを選ぶとき、バリスタが淹れるかボタン式のマシンかは気になりますか？それとも焙煎度や、チェーンかどうかのほうが大事ですか？
> 2. ふだんはどうやって調べていますか？（Googleマップ、Instagram、食べログ、行ってみる、など）
> 3. このエリアで載せたほうがいいお店はありますか？ドリップ専門の喫茶店も歓迎です。
>
> 「使わないと思う」という意見もとても参考になります。

---

## 4. 댓글에 답하는 법

원칙: 짧게, 고맙다고, 방어하지 않기. 답은 데이터다. 논쟁에서 이기려 하지 않는다. 링크를 반복해 붙이지 않는다.

| 이런 댓글 | 이렇게 답한다 (영어 예) | 기록 |
|---|---|---|
| "Just use Google Maps / look at the photos." | "Fair — that's what I do now too. When the photos don't show the machine, what do you do?" | Q1: 대체 수단, 아픔 정도 |
| "Barista vs push-button doesn't matter, only the beans/roast do." | "That's really useful, thanks. Would 'has espresso / doesn't' be enough for you, or is there something else you'd want listed?" | Q2: 구분이 무의미하다는 의견 (중요) |
| "Almost every cafe there has a machine." | "Could be — I'm counting that now. If it's nearly all the same, I'll change the focus." | §14 테스트 2와 연결 |
| 카페 추천 | "Thanks! Do you remember if a barista pulled the shot, or was it a push-button machine?" | Q3: 카페 후보 + 출처 = Reddit 댓글 링크, 날짜 |
| "Your data for X is wrong." | "Thanks — I'll check and fix it. What did you see there, and roughly when?" | 정정 후보. 실제 출처로 다시 확인한 뒤에만 고친다 |
| "This is self-promo / ad." | "Understood, sorry if it came across that way. It's free and non-commercial, but I'll leave it to the mods." | 모드 판단 기록. 반박하지 않는다 |
| "What's the business model?" | "None for now — it's a student hobby project. If hosting ever costs money I might add ads, but not now." | — |
| 기능 요청 (평점, 분위기, 와이파이 등) | "Noted, thanks. For now I'm keeping it to how the coffee is made, so it stays easy to check." | 요청 목록에만 적는다. PRD 비목표와 비교 |
| 일본어 댓글 | 일본어로 짧게 답한다. 「ありがとうございます、参考にします。」 | 언어 표시 |

**하지 않을 것:** 다른 계정으로 맞장구치기, 투표 부탁, 삭제된 글 다시 올리기, DM으로 링크 보내기, 숫자를 지어내 설득하기.

---

## 5. 답을 저장소에 기록하는 체크리스트

게시 후 3일과 7일에 한 번씩 정리한다. 기록할 곳은 이 파일 아래 "결과" 절(아래)에 추가하고, 결정이 바뀌면 PRD 다음 버전이나 `docs/tracker.md`에 연결한다.

- [ ] 글마다: 서브레딧, 게시 날짜와 **시간(JST, 요일 포함)**, 글 링크, 삭제 여부(삭제되면 모드가 준 이유). 어느 시간대가 반응이 좋았는지 나중에 비교하는 데 쓴다
- [ ] 반응 수: 댓글 수, 업보트 대략 (숫자는 본 그대로, 반올림하지 않기)
- [ ] Q1–Q5별로 답을 한 줄씩 요약하고, 댓글 링크를 단다. 같은 사람의 여러 댓글은 한 명으로 센다
- [ ] 여행자 / 거주자 / 바리스타·업계를 댓글에서 알 수 있으면 표시 (모르면 "모름")
- [ ] **"쓰겠다 / 안 쓰겠다 / 모르겠다"** 를 따로 센다 — §14 go rule의 "요청 없이 나온 요청" 판단에 쓴다
- [ ] 추천받은 카페: 이름, 역, 추천한 댓글 링크, 날짜. **데이터 CSV에는 바로 넣지 않는다.** PRD §6의 출처(카페 사이트, 카페 게시물, 방문, 기사)로 확인한 뒤에만 넣는다. Reddit 댓글 자체를 출처로 쓸지는 창업자가 정할 것 (§6 목록에는 아직 없음)
- [ ] 데이터 오류 지적: 카페 id, 내용, 댓글 링크 → 다시 확인할 목록에
- [ ] 세미 vs 풀오토 구분에 대한 의견을 따로 모은다 (§14 테스트 2, §5 분류에 바로 영향)
- [ ] Google 지도·Ask Maps를 언급한 답은 [google-ask-maps.md](google-ask-maps.md) 결과 절에도 링크
- [ ] 댓글 작성자의 사용자 이름은 기록하지 않는다. 댓글 링크만 남긴다
- [ ] 다 모은 뒤 한 문단으로: "이 답으로 무엇을 바꾸는가 / 바꾸지 않는가"

## 6. 이미 있는 스레드에서 본 것 (2026-12-04)

창업자가 브라우저에서 복사해 준 스레드 9개를 읽었다. 무작위 표본이 아니라 "coffee in Japan" 검색에서 고른 글이라, 경향을 보는 참고용이다. 사용자 이름은 적지 않는다.

읽은 스레드: [r/coffeejp 이탈리아·프랑스인의 에스프레소 경험](https://www.reddit.com/r/coffeejp/comments/1y1rg8r/), [r/espresso 도쿄 라테 28잔 순위](https://www.reddit.com/r/espresso/comments/1y70hhp/), [r/espresso 일본 어디서 좋은 에스프레소를](https://www.reddit.com/r/espresso/comments/1k17ir7/), [r/espresso 일본에선 에스프레소를 잘 안 마시나](https://www.reddit.com/r/espresso/comments/1o5d2ie/), [r/pourover Japan has changed me](https://www.reddit.com/r/pourover/comments/1xfuemn/), [r/pourover 일본 커피는 왜 과대평가되나](https://www.reddit.com/r/pourover/comments/1wsd96n/), [r/AskAJapanese 일본 커피 문화](https://www.reddit.com/r/AskAJapanese/comments/1r4gj8y/), [r/JapanTravelTips 도쿄 카페인 문화](https://www.reddit.com/r/JapanTravelTips/comments/1x7isrd/), [r/TrashTaste 일본 커피는 좋다던데](https://www.reddit.com/r/TrashTaste/comments/12epgcr/)

### Q1. 문제가 있는가 — 있다, 특히 에스프레소 문화권 방문자에게

- 여러 스레드에서 같은 말이 나온다. **일본의 기본은 드립이고, 에스프레소는 찾아다녀야 한다.** 일본 거주 호주인은 팔리는 커피의 대부분이 드립이라고 했고, 다른 댓글은 스타벅스가 아니면 에스프레소를 "사냥"해야 한다고 했다.
- 불만은 주로 **호주·뉴질랜드·유럽 출신**에게서 나온다. 좋은 에스프레소나 플랫 화이트를 찾기 어려웠다는 글, 일본 에스프레소가 별로라며 오사카 추천을 구하는 이탈리아·프랑스인 글이 있었다. → PRD §3 사용자 중 "방문자"의 가장 뚜렷한 집단.
- 반대 의견도 많다. "제대로 된 스페셜티 카페에 가면 에스프레소도 훌륭하다", "체인만 골라 간 것 아니냐." 즉 **좋은 곳은 있는데 어디인지 모르는 것**이 문제라는 쪽에 가깝다. 이 프로젝트가 풀려는 문제와 맞는다.

### Q2. 세미오토 vs 풀오토 — 사람들이 쓰는 말이 아니다 (중요)

- 9개 스레드 어디에서도 **"세미오토", "풀오토", "슈퍼오토매틱"으로 카페를 고르는 말은 나오지 않았다.** 가장 가까운 것은 "주인이 수동으로 샷을 뽑는다"는 칭찬, 편의점 자동 머신은 "적어도 일정하다"는 말 정도였다.
- 사람들이 실제로 쓰는 축은 다음과 같다.
  - **스페셜티 / 서드 웨이브 vs 체인** (스타벅스, 도토루, 털리스, 코메다)
  - **로스팅** — 라이트 로스트 vs 이탈리아식 다크 로스트. 이탈리아·프랑스 쪽 불만의 핵심은 기계가 아니라 맛(산미, 크레마, 로스팅)이었다
  - 원두 정보(산지 카드), 코퍼멘트 원두인지 투명하게 밝히는지
- **시사점 [해석]:** "에스프레소를 머신으로 만드는가"는 맞는 질문이지만, 세미/풀오토라는 용어는 사용자 언어가 아닐 수 있다. 화면에서는 "바리스타가 뽑는 에스프레소 / 버튼식 자동 머신 / 에스프레소 없음(드립)"처럼 풀어 쓰는 편이 나을 수 있다. PRD §14 테스트 2와 함께 판단할 것. 로스팅은 PRD §4 비목표지만, 요청이 많으면 다시 볼 후보.
- 초안 A·B의 Q2 질문은 그대로 두되, 답에서 "구분이 의미 없다"가 많이 나오면 이 판단의 근거로 쓴다.

### Q4. 어떻게 찾는가

- 바리스타에게 다음 카페를 물어보기(번역 앱으로), 친구 추천, **커피 서브레딧**, 동네에서 Google 지도 검색, 걸어 다니다 발견.
- 커피 서브레딧의 팁으로 **지도에서 "coffee" 대신 "coffee roaster"로 검색하라**는 말이 나왔다.
- 찾은 곳은 **Google 지도 핀(저장 목록)**에 넣는다. "공개 리스트 있으면 공유해 달라"는 요청도 있었다 → F7 공유 리스트의 수요 신호.
- 한국 여행에선 Naver·Kakao 지도를 쓴다는 언급도 있었다(창업자 참고).

### 다른 실용 정보 (데이터 항목 후보)

- **영업 시작 시간:** 개인 카페는 9–10시 이후, 체인(스타벅스, 코메다, 도토루 등)은 7시쯤부터라는 말이 반복된다. 아침에 커피를 찾는 여행자의 실제 고민이다.
- **현금만 받는 가게**, 대기 줄, 좌석, 아이 동반 가능 여부도 질문으로 나왔다.
- 일본의 아이스 라테가 에스프레소가 아니라 드립 커피로 만든 카페오레에 가깝다는 일본인 댓글이 있었다. PRD §5의 "라테가 있어도 에스프레소가 없으면 `espresso_none`" 규칙과 맞는 이야기다.

### 출시 지역 카페 후보 (확인 전, 데이터에 바로 넣지 않음)

댓글에서 시부야·오모테산도·하라주쿠 근처로 언급된 곳. PRD §6 출처로 확인한 뒤에만 넣는다.

| 카페 | 언급된 내용 | 지역 |
|---|---|---|
| Philocoffea | 라테 순위 4위, 다른 글에도 추천 | 오모테산도 |
| Fuglen | 시부야에서 괜찮은 에스프레소를 마셨다는 댓글, 토미가야 지점 순위 10위 | 시부야(토미가야) |
| Café Luigi | "제대로 된 에스프레소" | 하라주쿠 |
| Single O | 도쿄 리스트에 포함 | 시부야 |
| About Life | 도쿄 에스프레소 리스트에 포함 | 시부야 |
| Koffee Mameya | 푸어오버 전용이라는 댓글 → 에스프레소 없음 후보 | 오모테산도 |
| Reissue | 캐릭터 라테 아트 카페 | 하라주쿠 근처 |

지역 밖이지만 자주 나온 곳: Glitch(진보초·긴자), Coffee Swamp(신주쿠), Leaves, Bear Pond(시모키타자와), Onibus(나카메구로), Apollon's Gold, Brewman.

### 분위기와 글쓰기 시사점

- 커뮤니티는 **과대 홍보와 인플루언서에 회의적**이다. 유명 카페가 "마케팅 덕"이라는 비판이 많이 달렸다. 광고처럼 보이는 글은 역효과가 난다. 출처와 날짜를 보여 주는 방식은 이 분위기와 맞는다.
- 단정적인 불만 글에는 비꼬는 댓글이 많이 달렸다. 우리 글은 의견을 묻는 형태로, 겸손하게 쓴다.
- 비슷한 글이 받아들여진 예(제목만 봄, 열어 보지 않음): r/Tokyo에 커피 111곳을 점수 매긴 글, r/koreatravel에 "서울 커피 가이드에 관심 있나요?"라고 묻는 글이 관련 글 목록에 있었다. 둘 다 반응이 나쁘지 않아 보였다.

## 결과

(게시 후 기록)

| 날짜 (요일) | 시간 (JST) | 서브레딧 | 글 링크 | 상태 | 요약 |
|---|---|---|---|---|---|
| 2026-12-04 (금) | 16:50 | r/coffeejp | [Which coffee chains in Japan actually serve espresso?](https://www.reddit.com/r/coffeejp/comments/1ycigqd/which_coffee_chains_in_japan_actually_serve/) | 게시됨, 삭제 안 됨 | 초안 G 짧은 버전. 링크 없음. 3일째 정리는 아래. 7일째(12-11) 정리 예정 |

### 3일째 정리 (2026-12-07, 측정 2026-12-08)

**반응 수:** 댓글 15개(내 답글 2개 포함), 다른 사람 댓글 13개, 서로 다른 사람 11명. 점수 0–2(볼 때마다 다르게 표시). 조회수 3.8천.

**얼마나 뜨거웠나:** 같은 서브레딧 최근 1년 글 90개를 각자 처음 72시간으로 잘라 비교했다. 다른 사람 댓글 수로 **94번째 백분위**(91개 중 6위)이고, 텍스트 글끼리만 보면 92번째다. 점수는 하위권이다. 계산과 한계: [reddit-reaction.md](reddit-reaction.md).

**질문별로 (§1):**
- **Q1 문제가 있는가:** 11명이 답할 만큼 관심 있는 질문이다. 다만 "이런 사이트가 있으면 쓰겠다"거나 리스트를 달라는 말은 없었다. **쓰겠다 0 / 안 쓰겠다 0 / 모르겠다 0** (아무도 사이트 이야기를 하지 않음. 링크 없는 질문 글이라 당연하다).
- **Q2 세미 vs 풀오토:** 아무도 이 구분을 말하지 않았다. 답은 "어느 체인에서 에스프레소를 마실 수 있나"였다. §6에서 본 9개 스레드와 같은 결과다. → "에스프레소 머신 있나 없나"를 주 질문으로 바꾸는 근거(PRD §2, plan 08 예정).
- **추천받은 체인:** 스타벅스가 가장 많이 나왔다. 그 밖에 블루보틀, Streamer, Byron Bay, Segafredo, illy. 데이터에는 PRD §6 출처로 확인한 뒤에만 넣는다.
- **답이 뻔하다는 의견:** "대도시 스페셜티 카페는 보통 에스프레소 머신이 있다, 시골이면 찾기 힘들 수 있다"는 댓글이 있었다. 출시 지역에서는 거의 모든 카페에 머신이 있을 수 있다는 우려(PRD §13)와 같은 이야기다. 판단은 그대로 M0 데이터로 한다. 다른 댓글은 "개인 카페엔 많고 체인에 없을 뿐"이라고 했다.
- **이어진 질문:** 플랫 화이트를 어디서 마실 수 있느냐는 질문이 답글 5단계까지 이어졌다. 호주·뉴질랜드식 메뉴를 찾는 사람이 있다는 신호다.

**이 답으로 바꾸는 것:**
- PRD §2 근거에 이 결과를 적는다(무엇을 보여 주고 무엇을 보여 주지 않는지 함께).
- PRD §14에 M0 현황을 적는다. go rule은 그대로 둔다.
- 다음 글은 질문만 하지 말고 볼거리(리스트·지도)를 앞에 둔다. 그때 "쓰겠다" 수를 셀 수 있다.

**바꾸지 않는 것:** 인터뷰 3명 조건. Reddit 답은 불편 정도를 재지 않는다.
