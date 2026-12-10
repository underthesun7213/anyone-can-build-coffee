# 경쟁: 사람들이 지금 쓰는 대안 비교 (리서치 노트, D4)

Status: 조사 완료 (초안) · 확인일: 2026-12-10

범위: [pitch-data-plan.md](pitch-data-plan.md) D4. 에스프레소 문화권 방문자·거주자가 시부야·오모테산도·하라주쿠에서 "여기서 머신으로 뽑은 에스프레소를 마실 수 있나?"를 알아내려 할 때 지금 쓰는 도구를 비교한다. 9번 장 2×2 그림의 근거.

기준 카페: [cafe-data/README.md](cafe-data/README.md)의 출시 지역 독립 카페 후보 36곳. 커버리지는 그중 **10곳 표본**으로만 확인했다 (전수 조사 아님). 표본: About Life Coffee Brewers, 名曲喫茶ライオン, The Local, PELLS coffee & bar, Koffee Mameya, LATTEST, HIGUMA Doughnuts × Coffee Wrights, The Roastery by Nozy Coffee, Chop Coffee, Be A Good Neighbor Coffee Kiosk.

표기: [확인] 이번에 페이지를 직접 열어 봄 · [기존] 저장소의 다른 리서치 문서에서 가져옴 · [미확인] 이번에 열어 보지 못함 (앱 전용, 로그인 필요 등) · [해석] 필자 판단.

---

## 1. 대안별 기록

### 1-1. Google 지도 (필터·속성·리뷰·메뉴)

1. **머신 유무에 답하나: 가끔.** 업체 속성에는 "Offerings" 범주에 "Coffee", "OK to Just Order Coffee" 같은 항목은 있지만 에스프레소 항목은 없다 (2020년 제3자 목록, 최신 여부 미확인). ([Chatmeter, 2020-08-21](https://www.chatmeter.com/blog/your-guide-to-google-my-business-attributes/)) 속성은 카테고리·나라마다 다르고 자주 바뀐다고 Google 개발자 문서가 적는다. ([Google Business Profile API: attributes](https://developers.google.com/my-business/content/attributes)) 따라서 답은 사용자가 올린 메뉴 사진, 리뷰 본문, 매장 사진 속 머신에서 직접 찾아야 한다 [해석].
2. **출처·날짜: 부분적.** 리뷰와 사진에는 올린 사람과 대략의 시점이 붙지만, "이 카페는 에스프레소가 있다"는 **사실 하나**에 출처와 확인 날짜가 붙지는 않는다 [해석, 화면 미확인].
3. **언어:** 영어·일본어 모두 (UI와 리뷰 자동 번역) [미확인, 일반 지식].
4. **커버리지 (표본 10곳):** 확인 못 함. Google 지도 페이지는 이 환경에서 읽을 수 없었다. 36곳은 OSM에서 찾은 실제 가게라서 거의 모두 있을 것으로 **추정**한다 [미확인].
5. **비용·로그인:** 무료, 검색·열람에 로그인 불필요 [일반 지식].
6. **우리가 못 이길 강점:** 거의 모든 가게, 영업시간·길찾기·리뷰 수백 개가 이미 한 앱에 있고 방문자 휴대폰에 이미 깔려 있다.

**Ask Maps (Gemini 기반 질문 기능):**
- 2026-03-12 미국·인도에서 Android·iOS로 출시, 데스크톱은 "곧". 3억 곳 이상의 장소 정보와 5억 명 이상 기여자의 리뷰를 쓴다고 Google이 밝혔다. 답에 출처를 보여 주는지는 공지에 없다. ([Google 블로그, 2026-03-12](https://blog.google/products-and-platforms/products/maps/ask-maps-immersive-navigation/))
- **일본:** 2026-08-06 호주·브라질·캐나다·인도네시아·**일본**·멕시코 외 150여 개 나라로 확대, **영어로**. 일본어 지원은 기사에 없다. ([9to5Google, 2026-08-06](https://9to5google.com/2026/08/06/google-ask-maps-global/))
- 2026-11-16 유럽 30여 개국으로 확대, 총 200개 이상 나라·지역. ([Google 블로그: Ask Maps is coming to Europe](https://blog.google/products-and-platforms/products/maps/ask-maps-is-coming-to-europe/), [FourWeekMBA](https://fourweekmba.com/ai-googles-ask-maps-hits-200-countries-up-from-2-in-march/))
- 정확도·출처 표시는 창업자가 따로 테스트한다 ([google-ask-maps.md](google-ask-maps.md), D1). 이 문서에서는 판단하지 않는다.

### 1-2. 타베로그 (食べログ)

1. **머신 유무에 답하나: 가끔 (에스프레소 유무만, 머신 종류는 아님).** 검색 조건에 커피·에스프레소·추출 방식 필터는 **없다.** "ドリンク" 조건은 "ワインあり·日本酒あり·焼酎あり"뿐이고, 장르는 "カフェ·喫茶店·コーヒースタンド" 수준이다. ([타베로그 コーヒースタンド 목록 페이지](https://tabelog.com/rstLst/SC100601/3/)) 다만 가게가 등록한 메뉴에 에스프레소가 있으면 알 수 있다. 예: The Roastery by Nozy Coffee의 드링크 메뉴에 Espresso ¥480, Americano ¥550. 머신 언급은 없다. ([타베로그 영어판, Nozy 메뉴](https://tabelog.com/en/tokyo/A1303/A130301/13161140/dtlmenu/drink/))
2. **출처·날짜: 있음 (메뉴가 있을 때).** 같은 페이지에 "Last updated : 2019/09/30"과 "가게 직원이 공개한 정보"라는 표시가 있다. 날짜는 있지만 **7년 전**이다. ([같은 페이지](https://tabelog.com/en/tokyo/A1303/A130301/13161140/dtlmenu/drink/))
3. **언어:** 일본어, 영어판 있음 (tabelog.com/en). 영어판은 리뷰가 거의 일본어다 [해석].
4. **커버리지 (표본 10곳):** 확인 4곳 (Nozy·Koffee Mameya [확인], Chop Coffee·HIGUMA [기존: cafe-data README]). 없음 2곳 (The Local·PELLS, [기존]). 나머지 4곳 (About Life, ライオン, LATTEST, Be A Good Neighbor)은 웹 검색으로 가게 페이지를 찾지 못했다 — 없다는 뜻이 아니라 **확인 못 함**. ([Koffee Mameya 타베로그](https://tabelog.com/en/tokyo/A1306/A130602/13204760/dtlphotolst/5/))
5. **비용·로그인:** 열람 무료, 로그인 불필요 (일부 기능은 유료 회원) [미확인].
6. **우리가 못 이길 강점:** 일본인 리뷰 양과 "지금도 영업 중인가"를 보여 주는 최근 방문 리뷰 — 우리 README도 영업 여부를 타베로그로 확인했다.

### 1-3. 인스타그램 검색

1. **머신 유무에 답하나: 가끔.** 가게 계정이나 태그된 게시물 사진에 머신이 찍혀 있으면 알 수 있다. 하지만 "에스프레소 있음"을 찾아 주는 검색은 없다. 일본에서는 2021-06 지도 검색이 먼저 출시됐고 카페·레스토랑 등 카테고리로 거를 수 있다. ([Meta 일본 발표, 2021-06](https://about.fb.com/ja/news/2021/06/mapsinjapan/)) 결과는 "사용자 게시물이 바탕"이다. ([Business Insider Japan, 2025-02-19](https://www.businessinsider.jp/article/2502-instagram-local-search/))
2. **출처·날짜: 게시물마다 있음, 사실에는 없음.** 누가 언제 올렸는지는 보이지만, 그 사진이 지금 메뉴를 말하는지는 사용자가 판단해야 한다 [해석].
3. **언어:** 영어·일본어 (게시물은 대부분 일본어 해시태그) [해석].
4. **커버리지 (표본 10곳):** 확인 못 함. 표본 카페 대부분이 공식 계정을 가진 것으로 보이지만 (예: LATTEST는 Good Coffee 페이지에 인스타그램 링크가 있음, [Good Coffee LATTEST](https://goodcoffee.me/coffeeshop/lattest/)) 하나씩 열어 보지 않았다 [미확인].
5. **비용·로그인:** 무료. 웹에서 해시태그·검색은 **로그인 필요**라는 제3자 설명이 여럿 있다 (공식 문서 아님). ([Peekstories, 2026](https://peekstories.com/blog/search-instagram-without-account-2026))
6. **우리가 못 이길 강점:** 사진. 분위기·라테 아트·현재 메뉴판을 가장 최근 모습으로 보여 준다.

### 1-4. Reddit 스레드

1. **머신 유무에 답하나: 가끔.** "어디서 좋은 에스프레소를?" 같은 스레드에서 카페 이름이 나온다. 하지만 답이 틀릴 수 있다. 예: 한 댓글은 Koffee Mameya를 "푸어오버 전용"이라고 했지만 ([기존: reddit-outreach.md §6](reddit-outreach.md)), 2018년 글은 커스텀 Synesso Hydra를 적었고 ([기존: cafe-data README](cafe-data/README.md)) Time Out은 서서 에스프레소나 필터를 마실 수 있다고 적는다. ([Time Out Tokyo, Koffee Mameya](https://www.timeout.com/tokyo/restaurants/koffee-mameya)) → 현재 어느 쪽이 맞는지는 이번에 확인하지 않았다.
2. **출처·날짜: 글 날짜만.** 댓글에는 작성 시점이 있지만 근거 링크는 거의 없다 [기존].
3. **언어:** 영어. (일본어 사용자가 쓰는 곳 아님.)
4. **커버리지 (표본 10곳):** 읽은 스레드 9개에서 출시 지역으로 언급된 곳 중 36곳 후보와 겹치는 것은 About Life와 Koffee Mameya **2곳**. 나머지 언급(Philocoffea, Fuglen, Single O 등)은 36곳 목록 밖이다. ([reddit-outreach.md §6](reddit-outreach.md), [r/espresso 일본 어디서 좋은 에스프레소를](https://www.reddit.com/r/espresso/comments/1k17ir7/))
5. **비용·로그인:** 읽기 무료·로그인 불필요, 질문하려면 계정 필요.
6. **우리가 못 이길 강점:** 맛에 대한 판단. 사람들은 머신보다 로스팅·산미·바리스타 실력을 이야기한다 ([기존: reddit-outreach.md §6 Q2](reddit-outreach.md)). 그리고 질문하면 사람이 답해 준다.

### 1-5. 스페셜티 커피 지도·가이드

조사한 것: Good Coffee (일본), Roasters 앱 (해외), European Coffee Trip (해외). 이용자 수는 어느 곳도 공개 자료로 확인하지 못했다. "가장 많이 쓰는" 순위가 아니라 검색에서 가장 자주 나온 것들이다.

#### Good Coffee (goodcoffee.me)

1. **머신 유무에 답하나: 예 (실린 가게라면).** 가게 페이지에 **에스프레소 머신 모델**과 추출 방식이 적혀 있다. 예: LATTEST "SIMONELLI APPIA II" ([LATTEST](https://goodcoffee.me/coffeeshop/lattest/)), The Local "La Marzocco Linea PB" ([The Local](https://goodcoffee.me/coffeeshop/the-local/)), 오모테산도 Coffee Wrights "Synesso S200" ([Coffee Wrights 表参道](https://goodcoffee.me/coffeeshop/coffee-wrights-omotesando/)). 다만 모든 가게에 머신 칸이 있지는 않다 (About Life는 추출 방식 "エスプレッソ"만, [About Life](https://goodcoffee.me/coffeeshop/about-life-coffee-brewers/)).
2. **출처·날짜: 없음.** 가게 페이지에 작성·갱신 날짜가 없고, 사이트 하단 "©2012 - 2026"만 있다. 그래서 낡은 정보가 섞인다: The Local은 여전히 渋谷2-10-15로 실려 있고, PELLS도 실려 있지만, 우리 조사에서 두 곳 모두 영업 여부가 불분명했다 ([기존: cafe-data README](cafe-data/README.md), [Good Coffee 시부야](https://goodcoffee.me/area/shibuya/)).
3. **언어:** 일본어만 (메뉴 라벨 일부 영어). /en/ 경로는 404 [확인].
4. **커버리지 (표본 10곳):** **7곳** — About Life, The Local, PELLS, LATTEST, Chop Coffee, Be A Good Neighbor, Coffee Wrights 오모테산도 (HIGUMA 매장과 같은 곳인지는 미확인). 없음: ライオン, Koffee Mameya, Nozy (사이트 검색 결과 없음). 지역 페이지 수: 시부야 12, 오모테산도 8, 하라주쿠 4, 도쿄 전체 137. ([시부야](https://goodcoffee.me/area/shibuya/), [오모테산도](https://goodcoffee.me/area/omotesando/), [하라주쿠](https://goodcoffee.me/area/harajuku/))
5. **비용·로그인:** 무료, 로그인 없음 [확인].
6. **우리가 못 이길 강점:** 머신 **모델명**까지 적힌 페이지가 이미 있다. 우리가 "모름"으로 남긴 LATTEST 모델 (README는 "model not named")을 이 사이트가 적고 있다 — 출처 후보로 쓸 수 있다 (날짜가 없다는 한계와 함께).

#### Roasters 앱

1. **머신 유무에 답하나: 아니오 (공개 페이지 기준).** 웹 가이드는 숫자만 보여 준다 (도쿄 338곳, 일본 894곳, "Counts as of December 2026"). 테마 가이드 "Espresso"가 있지만 가게 단위 정보는 웹에 없다. ([Roasters 도쿄 가이드](https://roasters.app/city-guides/tokyo), [Roasters 일본](https://roasters.app/guides/countries/japan)) App Store 설명에 추출 방식·머신 필터 언급은 없다. 앱 안의 가게 페이지는 [미확인].
2. **출처·날짜:** 공개 페이지에는 집계 날짜만. 앱 안은 [미확인].
3. **언어:** 영어·스페인어·포르투갈어·독일어·프랑스어. **일본어 없음.** ([App Store](https://apps.apple.com/us/app/rstrs/id1466079049))
4. **커버리지 (표본 10곳):** 확인 못 함 (앱 전용).
5. **비용·로그인:** 무료지만 **계정 필요** (Apple·Google·이메일). 유료 PRO Club ("Open now, Nearest and Newest" 필터 등). App Store 평점 4.3 (112개). ([App Store](https://apps.apple.com/us/app/rstrs/id1466079049))
6. **우리가 못 이길 강점:** 일본 64개 도시·도쿄 338곳, 해외 도시까지 한 앱 — 여행자가 다른 나라에서도 쓰는 도구.

#### European Coffee Trip

- **도쿄·일본을 다루지 않는다.** App Store 설명은 유럽에 살거나 여행하는 사람용, 39개국 5,000곳 이상. ([App Store](https://apps.apple.com/us/app/id1524488773)) 유럽 출신 대상 사용자가 고향에서 쓰던 도구가 일본에서는 끊긴다는 점만 기록한다 [해석]. 표에서는 뺀다.

---

## 2. 비교표

| 대안 | ① 머신 유무에 답하나 | ② 그 사실에 출처·날짜 | ③ 언어 | ④ 표본 10곳 중 | ⑤ 비용·로그인 | ⑥ 우리가 못 이길 강점 |
|---|---|---|---|---|---|---|
| Google 지도 (속성·리뷰·사진) | 가끔 (리뷰·사진에서 직접 찾아야) | 부분 (리뷰 작성자·시점만) | EN·JA | 미확인 (거의 전부로 추정) | 무료, 로그인 불필요 | 모든 가게·영업시간·길찾기·리뷰 양 |
| Google Ask Maps | 테스트 전 (D1) | 공지에 없음 | 일본에서는 **영어만** (2026-08) | 미확인 | 무료 | 자연어 질문 하나로 지도 위 답 |
| 타베로그 | 가끔 (메뉴에 에스프레소가 있을 때, 머신은 안 나옴) | 있음 (메뉴 "Last updated", 가게 제공) — 오래될 수 있음 | JA·EN | 확인 4 / 없음 2 / 미확인 4 | 무료 열람 | 일본인 리뷰 양, 영업 여부 |
| 인스타그램 | 가끔 (사진에 머신이 보이면) | 게시물 날짜만 | EN·JA | 미확인 | 무료, 검색에 로그인 필요 | 최신 사진·분위기 |
| Reddit | 가끔 (틀릴 수 있음) | 댓글 날짜만, 근거 거의 없음 | EN | 2 (스레드 9개 기준) | 읽기 무료 | 맛 평가, 사람이 답해 줌 |
| Good Coffee | **예 (실린 곳은 머신 모델까지)** | **없음** (페이지 날짜 없음, 낡은 항목 있음) | JA | **7** | 무료, 로그인 없음 | 머신 모델명 |
| Roasters 앱 | 아니오 (웹 기준, 앱 안 미확인) | 미확인 | EN 외 4개, JA 없음 | 미확인 | 무료+유료, **계정 필요** | 전 세계·일본 894곳 |
| **우리 (espresso-japan)** | **예** (상태 값으로 바로) | **예** (사실마다 링크·날짜) | EN·JA | 독립 카페 **5 + 추가 6곳** ([cafe-data README](cafe-data/README.md)), 36곳 중 약 3분의 1 [해석] | 무료, 로그인 없음 | — |

주: 우리 커버리지 숫자는 README 기준 (`espresso_semi` 4, `espresso_none` 1, 2026-12-08 `espresso_machine` 추가 6: Valley Park Stand, 虎へび珈琲, HIGUMA, No Free Coffee, NOA Coffee, the deck). 표본 10곳으로 세면 우리는 About Life, ライオン, Koffee Mameya, LATTEST, HIGUMA, Nozy **6곳**이다 — Good Coffee(7곳)보다 적다.

---

## 3. 2×2 배치 (9번 장 초안)

가로: 머신 유무에 답하나 (왼쪽 아니오·가끔 → 오른쪽 예). 세로: 그 사실에 출처와 날짜가 있나 (아래 없음 → 위 있음).

```
                 출처·날짜 있음
                      │
   타베로그 (메뉴     │      우리
   갱신일은 있으나    │
   머신은 안 나옴)    │
                      │
 아니오/가끔 ─────────┼───────── 예
                      │
   Google 지도        │      Good Coffee
   인스타그램         │
   Reddit             │
   Roasters (웹 기준) │
   Ask Maps (? 테스트 전)
                      │
                 출처·날짜 없음
```

- **타베로그 (왼쪽 위 경계):** 가게가 올린 메뉴에 갱신일이 붙지만, 에스프레소 유무까지만 알 수 있고 그 날짜가 몇 년 전일 수 있다.
- **Google 지도 (왼쪽 아래):** 답은 리뷰·사진 더미 속에 있고, 사실 단위의 출처·확인 날짜는 없다.
- **인스타그램 (왼쪽 아래):** 사진에 머신이 보일 때만 알 수 있고, 날짜는 게시물 날짜일 뿐이다.
- **Reddit (왼쪽 아래):** 이름은 나오지만 근거 없는 댓글이며 틀린 예가 있다.
- **Roasters (왼쪽 아래, 잠정):** 공개 페이지에 가게 단위 추출 정보가 없다. 앱 안은 미확인.
- **Ask Maps (? 표시):** D1 테스트 결과로 위치를 정한다. 지금 놓으면 추측이다.
- **Good Coffee (오른쪽 아래):** 머신 모델까지 답하지만 날짜가 없어서 낡은 항목을 구별할 수 없다. **가로축에서 우리와 같은 칸에 있는 유일한 대안이다.**
- **우리 (오른쪽 위):** 상태로 바로 답하고 사실마다 출처·날짜가 있다. 단, 덮는 가게 수는 가장 적은 편이다.

**정직하게 말할 점:** 오른쪽 위가 비어 있다는 것은 "출처·날짜를 붙여 에스프레소 머신 유무에 답하는 도구"가 이번 조사에서 없었다는 뜻이지, 수요가 크다는 증거는 아니다. Good Coffee가 날짜만 붙이면 같은 칸에 들어온다.

---

## 4. 그들이 우리를 이기는 곳

- **커버리지:** Google 지도는 사실상 전부, 타베로그도 대부분을 다룰 것이다 (추정). 표본 10곳에서도 **Good Coffee(7곳)가 우리(6곳)보다 많다.** 우리는 36곳 후보 중 약 3분의 1만 상태를 정했다.
- **머신 모델 정보:** Good Coffee는 LATTEST·The Local·Coffee Wrights의 머신 **모델명**을 적고 있다. 우리는 LATTEST 모델을 "미기재"로 두었고, The Local은 상태를 정하지 못했다. 이 점에서는 그들이 더 많이 안다 (날짜가 없어서 지금도 맞는지는 별개).
- **리뷰와 맛 평가:** Google 지도·타베로그의 리뷰 양, Reddit의 맛 이야기. 사람들이 실제로 고르는 축은 머신보다 로스팅·스페셜티 여부라는 관찰이 이미 있다 ([reddit-outreach.md §6 Q2](reddit-outreach.md)). 우리는 맛을 평가하지 않는다.
- **사진:** 인스타그램·Google 지도. 우리는 사진이 없다.
- **영업시간·길찾기·영업 여부:** Google 지도와 타베로그가 기본으로 제공한다. 우리는 영업 여부를 확인하려고 타베로그를 쓴다.
- **이미 깔려 있음:** Google 지도와 인스타그램은 사용자가 이미 쓴다. 우리 사이트는 찾아와야 한다. Reddit에서도 찾은 곳은 Google 지도 저장 목록에 넣는다는 말이 나왔다 ([reddit-outreach.md §6 Q4](reddit-outreach.md)).
- **지역 범위:** Roasters는 일본 64개 도시, 해외까지. 우리는 역 3개.
- **Ask Maps:** 일본에서 영어로 이미 쓸 수 있다. 정확하다면 "질문 하나로 답"이라는 우리 장점을 상당 부분 가져간다. D1 결과 전에는 판단 보류.

---

## 5. 확인하지 못한 것

- **Google 지도:** 표본 10곳 커버리지, 일본 카페 페이지에 실제로 뜨는 속성 (일본어 UI에서 "コーヒー" 등), 리뷰 검색 칩. 이 환경에서 Google 지도 페이지를 읽을 수 없었다.
- **Ask Maps:** 정확도, 출처 표시, 일본어 지원 여부. D1에서 창업자가 확인.
- **인스타그램:** 지도 검색의 현재 모습 (앱 전용), 표본 카페 공식 계정 유무.
- **Roasters 앱:** 가게 페이지에 추출 방식·머신 정보가 있는지, 표본 커버리지 (앱 전용, 계정 필요).
- **타베로그:** About Life, ライオン, LATTEST, Be A Good Neighbor의 가게 페이지 (웹 검색으로 못 찾음, 타베로그 사이트 검색은 이 환경에서 결과가 안 나옴).
- **Good Coffee:** Coffee Wrights 오모테산도 페이지가 HIGUMA Doughnuts × Coffee Wrights 매장과 같은 곳인지. 앱이 있는지 (App Store에 같은 이름 앱이 있으나 같은 서비스인지 확인 못 함).
- **이용자 수:** 어느 스페셜티 가이드도 공개 이용자 수를 찾지 못했다. "가장 많이 쓰는" 순서는 근거 없음.
- 그 밖에 검색에 나왔지만 보지 않은 것: Pulled (pulled.coffee, 402 응답), Wanderlog 목록, Time Out Tokyo 카페 가이드 (편집 기사, 우리도 출처로 씀).
