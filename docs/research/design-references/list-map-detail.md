# 디자인 레퍼런스: 목록+지도, 카페 상세, 빈 화면·로딩 상태

Status: 조사 완료 · 확인일: 2026-12-04

관련: [PRD v0.6](../../prd/PRD-v0.6.md) §7 SC-01·SC-02·SC-03, §8 F1·F3·F8·F10 · [design-system](../../architecture/design-system.md) · [map-gestures](map-gestures.md) · [ADR-0007](../../adr/0007-map-leaflet-osm.md) · 현재 코드 `src/pages/[lang]/index.astro`, `src/components/CafeCard.astro`, `src/pages/[lang]/cafe/[id].astro`, `src/styles/`

## 결정할 질문

1. **목록+지도(SC-01/02):** 휴대폰과 데스크톱에서 지도와 목록을 어떤 배치로 두고, 둘을 어떻게 맞물리게(sync) 하며, 카드에 무엇을 얼마나 넣고, "Near me / By station" 조작부와 헤더를 어디에 고정하나?
2. **카페 상세(SC-03):** 사진 없이 맨 위(hero)를 어떻게 채우고, 에스프레소 상태·추출 방식·출처·확인일·폐점/이전 알림·Directions·뒤로 가기를 어떤 순서와 무게로 두나?
3. **빈 화면·로딩(SC-01/03):** 위치를 찾는 중, 위치 거부, 주변 1.5 km 안에 카페 없음, 필터 결과 0을 어떻게 보여 주나?

## 지금 상태 (코드에서 확인)

- **목록:** 헤더 → h1 "Cafes" → tagline(질문 한 문장) → "5 cafes" → 40vh 지도(220–480 px) → 세로 카드. 카드는 전체가 링크 하나(`CafeCard.astro`). 순서는 이름 → 에스프레소 배지 → 다른 방식 칩 최대 2개 → 체인 메모 → "Station: …". **거리는 아직 없다**(F1 미구현).
- 375 × 667 px 휴대폰을 어림하면, 브라우저 막대를 빼고 h1·tagline·개수·지도까지가 화면 대부분을 쓴다. 첫 화면에서 카드는 0~1장 정도만 보일 가능성이 크다(실기기 확인 필요). 사람들이 "예쁘지 않다"고 느끼는 원인의 상당 부분이 여기라고 본다. "무엇을 볼지"보다 "설명"이 먼저 나온다.
- **상세:** h1 → 다른 언어 이름 → 배지 → "Other methods" 칩 → 체인 메모 → 역·주소 `<dl>` → Website·Directions 버튼 → "Back to the list". **출처·확인일·오래된 정보 표시(F3)가 아직 화면에 없다.** 폐점·이전 표시도 없다(코드 주석: 다음 계획).
- 배지 문구는 **영어가 일본어보다 훨씬 길다**(`src/lib/icons.ts`: "No espresso machine — drip" vs 「エスプレッソなし・ドリップ」). "두 언어 길이" 문제는 보통과 반대로 EN 쪽에서 줄바꿈이 먼저 생긴다.
- 지켜야 할 결정: Leaflet + OSM(ADR-0007), 상세에는 지도 없음(F10), 배지는 색 + 글자 + 아이콘, 탭 영역 44 px, 색 값은 `tokens.css`에만, 웹 글꼴 없음.

## 조사 범위와 못 읽은 것

- 직접 읽은 것: Baymard 분할 보기 글, Mapbox·Google store locator 문서, Airbnb 지도 논문, Apple HIG Maps(마크다운판), NHS 약국 프로필, Tabelog 목록·상세, HappyCow 도시 목록, The Infatuation Tokyo 가이드, GOV.UK Design System(back link, notification banner, summary list), NN/g(빈 상태, skeleton), web.dev 권한 요청, WCAG 2.4.11, Android Compose `BottomSheetScaffold` 문서, 9to5Google, Pratt 학생 비평 2편.
- **못 연 것:** European Coffee Trip(403), Yelp 검색 화면(403), Wheelmap(403), m3.material.io·Apple HIG Sheets(JS만 와서 본문 없음), Apple Maps 웹(본문 없음), NHS 검색 결과 화면(JS, 검색 입력만 보임), Airbnb·Google Maps·Beli 실제 화면, Mobbin·Page Flows·Godly(로그인·이미지 위주라 시도하지 않음), Retty 폐점 표시(근거 못 찾음), Sprudge(디렉터리가 아니라 기사 매체라 이번 질문과 맞지 않아 제외).
- 위 "못 연 것"에 기댄 문장은 모두 "검색 요약 기준"이라고 적었다.

---

## 화면 1. 목록 + 지도 (SC-01 / SC-02)

### 패턴 비교

| 방식 | 레퍼런스 | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 지도 위, 목록 아래 (한 페이지 세로 스크롤) | 현재 사이트, [NN/g 모바일 지도](https://www.nngroup.com/articles/mobile-maps-locations/)(이전 문서), [Beli 비평 2022](https://ixd.prattsi.org/2022/02/design-critique-beli-ios-app/) | 정적 HTML 그대로. JS 없어도 목록이 남는다. 지도와 목록이 늘 함께 보인다 | 지도가 첫 화면을 먹어 카드가 적게 보인다. 스크롤·지도 제스처 충돌(→ [map-gestures](map-gestures.md)). 목록을 내리면 지도가 사라져 sync가 약하다 | 페이지 순서 = 읽기 순서라 낭독기에 가장 단순하다 |
| B. 목록 기본 + "Map" 전환 버튼 | [Airbnb 논문](https://arxiv.org/html/2407.00091v1)(앱은 목록·지도 동시 조작 없음), [Tabelog 목록](https://tabelog.com/tokyo/A1303/A130301/rstLst/CC02/)(지도는 별도 링크), [HappyCow](https://www.happycow.net/asia/japan/tokyo/)("City Map" 별도) | 카드가 첫 화면에 많이 보인다. 제스처 충돌이 없다 | [Baymard](https://baymard.com/blog/accommodations-split-view): 지도가 기본이 아닐 때 65%가 지도를 안 썼다. 전환 후 목록·지도 상태 불일치(Expedia 75%). F10("목록 위 지도")을 바꿔야 한다 | 전환 버튼은 `aria-pressed` 또는 두 개의 링크로 쉽다. 뒤로 가기 동작을 정해야 한다 |
| C. 전체 화면 지도 + 아래에서 끌어올리는 목록 sheet | Google Maps 앱(sheet 개편, [9to5Google 2024-07](https://9to5google.com/2024/07/14/google-maps-android-redesign/)), Apple Maps(HIG, [Maps](https://developer.apple.com/design/human-interface-guidelines/maps.md)), [Compose `BottomSheetScaffold`](https://developer.android.com/reference/kotlin/androidx/compose/material3/BottomSheetScaffold.composable) | 앱 같은 느낌. 지도와 목록이 동시에 보이고 동시에 조작된다 | 웹에서는 sheet 끌기·지도 끌기·페이지 스크롤 세 가지가 부딪친다. iOS 중첩 스크롤 버그, 스크롤 스냅 오차 보고가 있다(검색 요약 기준). JS 없으면 화면이 무너진다. 구현량이 가장 크다 | 끌기 손잡이에 키보드 대안, 포커스 관리, 가려진 포커스(WCAG 2.4.11)까지 직접 해야 한다 |
| D. (데스크톱) 분할 보기: 목록 왼쪽, 지도 오른쪽 고정 | [Baymard](https://baymard.com/blog/accommodations-split-view), [Mapbox store locator](https://docs.mapbox.com/help/tutorials/building-a-store-locator/), [Google store finder](https://developers.google.com/maps/architecture/ui-kit-store-finder), Airbnb 데스크톱([논문](https://arxiv.org/html/2407.00091v1)) | 가장 많이 검증된 데스크톱 패턴. hover·focus로 카드↔마커 sync가 자연스럽다. 스크롤 충돌이 거의 없다(지도는 페이지 스크롤과 별개 영역) | 넓은 화면 전용. 지도를 움직일 때 목록을 걸러 낼지(viewport filter) 정해야 한다 | 목록이 DOM 앞, 지도가 뒤에 오게 두면 낭독기·Tab 순서가 자연스럽다 |

정리: 휴대폰은 A를 다듬거나(B는 F10 변경, C는 비용·접근성 부담), 데스크톱은 D가 사실상 표준이다. 큰 앱(Google·Apple)은 C를 쓰지만 네이티브 sheet 기능에 기대고, 웹 사례(Airbnb 모바일 웹)도 카드가 지도 아래를 가려 핀을 못 누르는 문제를 겪었다(논문).

### 하위 주제별 관찰

**목록↔지도 sync**
- Mapbox 튜토리얼: 카드 클릭과 마커 클릭이 **같은 `selectStore` 함수**를 부른다. 활성 카드 강조 + 카드가 화면 밖이면 스크롤 + 마커를 선택 아이콘으로 + 지도 이동. 한 함수로 두 방향을 맞추는 구조가 핵심이다.
- Woosmap 예제(검색 요약 기준, [링크](https://developers.woosmap.com/js-samples/stores-list-sync-map/)): 기본 마커와 다른 "선택됨" 마커를 따로 둔다.
- Apple HIG Maps: 선택한 요소는 외곽선과 색 변화로 분명히 표시하라("Clearly identify elements that people select"). 지도 안 장소 카드는 위치가 보이게 두라.
- Google store finder: 지도 이동이 끝나면(`idle`, 약 300 ms debounce) 지도 안의 가게만 목록에 남긴다. Baymard는 이걸 사용자가 안심하는 요소로 봤다. 다만 카페가 25~30곳이라 이 사이트에는 과하다.
- Beli 비평(2022): 깃발을 누르면 커지고 아래에 식당 띠가 뜬다. 피드백이 좋다고 평가.

**카드 밀도(사진 유무)**
- Tabelog 목록: 이름 → "역 + 거리 / 장르" 한 줄 → 평점·예산 → 사진 여러 장 → 리뷰 발췌. 정보량이 많고 사진이 큰 비중. 역+거리를 한 줄로 묶는 방식은 우리에게 바로 쓸 수 있다.
- HappyCow: 카테고리(Vegan / Vegetarian / Veg Options)를 **작은 아이콘 + 글자**로 카드마다 붙인다. 3단계 속성으로 고르는 사이트라 우리 에스프레소 상태와 구조가 같다. 사진도 쓴다.
- The Infatuation: 사진 캐러셀 + 긴 편집 문단. 편집 매체형이라 "지금 어디로 갈까"에는 무겁다.
- Wheelmap(검색 요약 기준): 녹색·노랑·빨강·회색 마커 안에 장소 아이콘, 목록에 현재 위치로부터 거리. 역시 3단계 속성 지도다.
- 사진 없는 카드는 드물지만, 사진이 없다면 **속성 배지가 카드의 "그림" 역할**을 한다(HappyCow·Wheelmap의 아이콘 방식). 우리 배지는 이미 아이콘·색·글자를 가졌다.

**"Near me / By station" 조작부 위치**
- Baymard: 세로 사이드바 필터는 목록 공간을 빼앗았고, **가로 필터·정렬 막대**가 더 나았다.
- Tabelog: 정렬 4개를 목록 바로 위 한 줄에 둔다.
- HappyCow: 정렬 막대를 카드 바로 위에 둔다.
- Google store finder: "Near Me"는 휴대폰 사용자가 특히 중시한다고 적고, 위치 버튼을 두라고 한다.
- web.dev([권한 모범 사례](https://web.dev/articles/permissions-best-practices)): 위치는 **사용자가 무언가를 누른 뒤에** 묻고, "Use my location" 버튼이 좋은 계기다.

**고정(sticky) 헤더**
- WCAG 2.4.11([Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)): 고정 헤더·푸터가 Tab 포커스를 가리면 실패. `scroll-padding`(기법 C43)으로 푼다.
- 사이트 이름 + EN/JA만 있는 헤더를 고정할 이유는 약하다. 고정할 가치가 있는 것은 **정렬·필터 막대**다(목록을 내리다 정렬을 바꾸려는 순간).

### 레퍼런스 상세

#### Baymard Institute — Accommodations Split View
- <https://baymard.com/blog/accommodations-split-view> · 확인일 2026-12-04 · 본문 직접 읽음(2022-02-08, 호텔·숙소 검색 대상)
- 결과 목록 옆에 상호작용 지도를 두는 분할 보기를 권한다. 지도가 기본이 아닌 사이트에서 65%가 지도를 쓰지 않았고, 목록·지도 전환형에서 지도로 좁힌 결과가 목록에 반영되지 않는 문제(Expedia 75%)를 들었다. 함정으로 오버레이형 분할 보기(정렬이 가려짐), 세로 필터 사이드바를 든다.
- 숙소는 가격·위치를 비교하는 과제라 우리(근처 카페 한 곳 고르기)보다 지도 의존이 크다. 모바일 결과는 다루지 않는다.

#### Mapbox — Build a store locator
- <https://docs.mapbox.com/help/tutorials/building-a-store-locator/> · 확인일 2026-12-04 · 본문 직접 읽음
- 25% 사이드바 + 75% 지도. 카드와 마커가 한 함수로 선택 상태를 공유하고, 마커 클릭 시 카드를 강조·스크롤한다. 반응형 규칙은 없다(데스크톱 전용 예제).

#### Google Maps Platform — Store finder with Places UI Kit
- <https://developers.google.com/maps/architecture/ui-kit-store-finder> · 확인일 2026-12-04 · 본문 직접 읽음
- 지도 + HTML 사이드바. 지도 이동 후 화면 안 가게만 목록에 남긴다. 카드↔마커 강조는 다루지 않는다. 휴대폰 배치 지침도 없다.

#### Airbnb — Learning to rank for maps (arXiv 2407.00091)
- <https://arxiv.org/html/2407.00091v1> · 확인일 2026-12-04 · 본문 직접 읽음
- 데스크톱: 카드 격자 왼쪽, 지도 오른쪽, 카드마다 핀이 있어야 한다. 덜 중요한 곳은 가격 없는 작은 "mini-pin". 앱: 목록과 지도를 동시에 조작하지 않는다. 모바일 웹: 맨 위 카드가 지도 아래를 덮어 핀을 못 눌렀고 고쳤다.
- 우리에게 주는 것: 데스크톱 분할 보기, 그리고 휴대폰에서 카드·sheet가 지도를 덮으면 핀을 못 누르는 문제.

#### Google Maps / Apple Maps (sheet 방식)
- Google: <https://9to5google.com/2024/07/14/google-maps-android-redesign/> · 확인일 2026-12-04 · 기사 본문 읽음(앱 화면은 직접 보지 못함). 장소 정보가 전체 화면에서 **지도 위 sheet**로 바뀌었고, 지도 맥락을 더 보이게 했다고 쓴다. 접힌 상태에 무엇이 보이는지는 기사에 없다.
- Apple: <https://developer.apple.com/design/human-interface-guidelines/maps.md> · 확인일 2026-12-04 · 본문 직접 읽음(2024-12-18 갱신). 선택 표시, 겹친 핀 묶기(cluster), 지도 위 장소 카드 스타일(callout·compact·sheet), 작은 지도에 핀이 많으면 compact 카드, "중복 정보를 피하라"를 권한다. Sheets 문서 본문은 읽지 못했다.
- Material 3 bottom sheet 본문은 열리지 않았다. Android 문서: standard sheet는 본 화면과 **동시에 보고 조작**하는 용도, 접힌 높이(peek height)를 둔다.

#### Tabelog — 지역·장르 목록
- <https://tabelog.com/tokyo/A1303/A130301/rstLst/CC02/> · 확인일 2026-12-04 · 본문 직접 읽음
- 20건씩 페이지, 목록 위 정렬 4개, 지도는 "이 지역을 지도로 보기" 별도 링크. 카드: 이름, "역 + m / 장르" 한 줄, 평점, 예산, 사진 여러 장. 일본 사용자가 익숙한 "○○駅 350m" 표기는 그대로 따라 할 만하다.

#### HappyCow — Tokyo
- <https://www.happycow.net/asia/japan/tokyo/> · 확인일 2026-12-04 · 본문 직접 읽음(색과 아이콘 모양은 텍스트로만 확인)
- 카드마다 카테고리 아이콘 + 글자, 이름, 별점, 추천인. 카드 위 정렬 막대("Veg Type"으로도 정렬). 지도는 별도 "City Map".

#### Beli (학생 디자인 비평)
- <https://ixd.prattsi.org/2022/02/design-critique-beli-ios-app/> · 확인일 2026-12-04 · 본문 읽음. 2026 비평(<https://ixd.prattsi.org/2026/09/a-design-critique-of-beli-restaurant-discovery-and-social-platform/>)도 읽었으나 지도 이야기는 없었다.
- 정식 사용성 연구가 아닌 학생 비평이다. 색 깃발, 선택 시 커지는 깃발 + 아래 띠, 필터가 지도와 목록을 함께 좁힘. 상세 머리의 지도가 제목 뒤에 숨어 조작 가능한지 몰랐다는 지적.

### 이 프로젝트를 위한 선택지

#### 옵션 1-A (추천): "짧은 머리 + 고정 조작 막대 + 낮은 지도 + 촘촘한 카드", 데스크톱은 분할 보기

휴대폰(< 약 900 px)
1. 헤더(사이트 이름, EN/JA, 체인 가이드)는 **고정하지 않는다.**
2. h1은 짧게, tagline은 한 줄로 줄이거나 About로 보낸다. 개수는 조작 막대 안으로.
3. **조작 막대(sticky):** `[Near me] [By station ▾]` 두 칸 segmented + `Filters` 버튼 + "12 cafes". 내려가도 위에 붙는다. 높이 44 px 한 줄(일본어도 한 줄에 들어가는지 확인).
4. 지도: 지금 40vh → **약 30vh(최소 200 px)**로 낮춘다. 제스처는 [map-gestures](map-gestures.md) 결정 그대로.
5. 카드(아래 "카드 안" 참고): 사진 없이 약 88–110 px 높이. 첫 화면에 2~3장이 보이는 것을 목표로.
6. Sync(휴대폰): 마커 탭 → 지금처럼 팝업(이름·배지·Details) + 해당 카드에 "선택됨" 표시(`--accent` 왼쪽 테두리). 카드 → 지도 방향은 두지 않는다(카드 전체가 상세 링크라는 원칙 유지, 카드를 누르면 상세로 간다).

데스크톱(≥ 약 900 px)
- 왼쪽 목록(약 400–440 px, 페이지와 함께 스크롤), 오른쪽 지도 `position: sticky; top: 0; height: 100vh`. Baymard·Mapbox·Airbnb와 같은 구조.
- Sync: 카드에 **hover 또는 키보드 focus** → 같은 id 마커를 "선택됨" 스타일로(크게 + `--accent` 외곽선, 위로 올림). 마커 클릭 → 팝업 + 카드 강조 + 카드가 화면 밖이면 `scrollIntoView`(`prefers-reduced-motion`이면 즉시). 한 함수 `select(id, source)`로 두 방향을 처리(Mapbox 방식).
- 지도 이동으로 목록을 거르지 않는다(25–30곳이라 필요 없고, 결과가 사라지면 혼란).

카드 안(휴대폰·데스크톱 공통)
```
[이름 (UI 언어)]                         [350 m]
[■ 에스프레소 배지 — 전체 너비 아님, 글자 길이만큼]
[渋谷駅 · Hand drip · Siphon]   ← --text-muted, --text-sm
[Chain: Tully's Coffee]          ← 체인일 때만
```
- 거리를 오른쪽 위로(Near me일 때). By station일 때는 "역에서 350 m".
- 역·방식 칩을 한 줄 muted 텍스트로 합쳐 높이를 줄인다(칩 테두리 제거). 에스프레소 배지만 칩 모양을 유지해 원칙 1(상태가 가장 눈에 띔)을 지킨다.
- EN 배지 문구가 길다("No espresso machine — drip"). 카드에서는 짧은 형("No espresso · drip")을 쓰고 상세에서 긴 형을 쓰는 안을 검토(열린 질문).

장점: 지금 정적 구조와 F10을 바꾸지 않는다. JS 없이도 목록이 그대로다. 새 색 토큰이 필요 없다. 데스크톱이 "제대로 된 지도 사이트"처럼 보인다.
단점: 휴대폰에서 지도와 목록이 동시에 보이는 시간은 짧다(목록을 내리면 지도가 위로 사라짐). 조작 막대 고정은 2.4.11 대응(`scroll-padding-top`)이 필요하다.

#### 옵션 1-B: 목록 먼저 + "Map" 전환(휴대폰), 데스크톱 분할 보기
- 휴대폰 첫 화면은 조작 막대 + 카드만. 화면 아래 가운데 떠 있는 `Map` 버튼(Airbnb 방식, 검색 요약 기준) → 같은 페이지에서 지도가 화면을 채우고 `List` 버튼으로 돌아온다.
- 장점: 카드가 가장 많이 보인다. 제스처 충돌이 원천적으로 없다. 지도가 크다.
- 단점: F10("목록 위 지도") 변경 필요. Baymard의 "지도가 기본이 아니면 안 쓴다" 결과. 전환 상태를 URL(`?view=map`)에 둘지, 뒤로 가기가 무엇을 하는지 정해야 한다. 떠 있는 버튼이 마지막 카드나 출처 표기를 가릴 수 있다.

#### 옵션 1-C: 전체 화면 지도 + 목록 bottom sheet (비추천, 기록용)
- Google·Apple Maps 앱 방식. 웹에서는 sheet 끌기·지도·페이지 스크롤이 부딪치고, 키보드·낭독기용 대안(크기 조절 버튼, 포커스 관리)을 직접 만들어야 한다. 정적 사이트의 장점(JS 없이도 동작)을 잃는다. 데이터 25–30곳에 비해 비용이 크다.

---

## 화면 2. 카페 상세 (SC-03)

### 패턴 비교

| 방식 | 레퍼런스 | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 사진 hero (큰 이미지 + 이름 덮기) | [Apple HIG place card](https://developer.apple.com/design/human-interface-guidelines/maps.md)(full callout에 머리 이미지), [The Infatuation](https://www.theinfatuation.com/tokyo/guides/best-tokyo-restaurants)(사진 캐러셀), [Tabelog 상세](https://tabelog.com/tokyo/A1306/A130602/13018162/)(사진 탭) | 감성·신뢰감. 상점을 알아보기 쉽다 | **우리는 사진이 없다.** 저작권 때문에 가져올 수도 없다. 빈 자리 placeholder는 오히려 "없음"을 강조한다 | 이미지 위 글자는 대비 계산이 어렵다 |
| B. 사실 중심 텍스트 머리 + 행동 버튼 (사진 없음) | [NHS 약국 프로필](https://www.nhs.uk/services/pharmacy/pharmacy-direct/XFVE30/contact-details-and-opening-times), [GOV.UK summary list](https://design-system.service.gov.uk/components/summary-list/), [Apple HIG compact callout](https://developer.apple.com/design/human-interface-guidelines/maps.md)(이름·분류·짧은 주소·링크만) | 빠르고 정적 HTML에 맞다. 신뢰 신호(확인일)를 앞에 둘 수 있다 | 잘못하면 "공문서"처럼 밋밋하다(지금 상태). 시각적 중심이 필요하다 | `<dl>`·표·제목 구조가 낭독기에 가장 좋다 |
| C. 속성 배지를 hero로 (상태가 그림 역할) | HappyCow·Wheelmap의 속성 아이콘(목록에서 확인, 상세는 미확인), Beli 상세의 아이콘+글자 행동 버튼([비평](https://ixd.prattsi.org/2022/02/design-critique-beli-ios-app/)) | 사진 없이 시각적 중심이 생긴다. 이 사이트의 핵심 질문(에스프레소?)에 바로 답한다 | 배지를 크게 키운 새 변형이 필요하다 | 색·아이콘·글자 셋 다 이미 있다. 큰 글자 + 한 문장 설명으로 색 의존이 더 줄어든다 |
| D. 아래 고정 행동 막대 (Directions 등) | Google Maps 장소 sheet의 행동 줄(앱, 검색 요약 기준), Beli 상세 행동 버튼 | 길게 내려도 Directions가 손 닿는 곳 | 화면을 가리고 2.4.11 대응 필요. 내용이 짧은 페이지에는 과하다 | `scroll-padding-bottom` 필요. 낭독기에는 위치가 혼란스러울 수 있다 |

### 레퍼런스 상세

#### NHS — 약국 프로필 (Contact details and opening times)
- <https://www.nhs.uk/services/pharmacy/pharmacy-direct/XFVE30/contact-details-and-opening-times> · 확인일 2026-12-04 · 본문 직접 읽음
- 사진도 지도도 없다. 순서: breadcrumb + Back → 이름 h1 + 주소 → 주소 + "Get directions (opens in Google Maps)" 링크 → 전화·웹사이트 → 영업시간 표 → **"Last confirmed: <날짜>"** → 임시 변경 표 → 공휴일 표 → "Report an issue with information on this NHS profile".
- 우리와 거의 같은 문제(사진 없는 사실 페이지, 외부 지도로 길 안내, 정정 요청)를 푼 실서비스다. **"Last confirmed" 날짜와 "정보 오류 신고" 링크를 같은 페이지에 두는 것**이 그대로 F3·F5에 대응한다. 외부로 나가는 링크에 "(opens in Google Maps)"를 붙이는 것도 따라 할 만하다.
- 폐점은 표 칸의 "Closed"뿐이라 우리 폐점 알림 근거로는 약하다.

#### Tabelog — 상세
- <https://tabelog.com/tokyo/A1306/A130602/13018162/> · 확인일 2026-12-04 · 본문 직접 읽음
- 머리: 이름, 장르, 평점, **가장 가까운 역 + 출구 + 도보 분 + m**. 탭(Top · Menu · Photos · Reviews · Map). 기본 정보 표(店舗基本情報) + "お店が更新（1年前）" 같은 갱신 시점. 이 가게 페이지에 이전 전 주소 언급이 있었다.
- 폐점 표시 방식은 이번에 확인하지 못했다(폐점 가게 페이지를 찾지 못함).
- 일본 사용자에게 익숙한 "역 + 도보 시간 + m" 머리 줄, 그리고 "얼마나 오래된 정보인가"를 머리 근처에 두는 관례를 확인했다.

#### Apple HIG — Maps: Place cards
- <https://developer.apple.com/design/human-interface-guidelines/maps.md> · 확인일 2026-12-04 · 본문 직접 읽음
- 스타일이 full(머리 이미지 + 영업시간·연락처 타일 + "Open in Apple Maps")부터 compact(이름·분류·짧은 주소·링크), caption(링크만)까지. 사진은 full 스타일의 일부일 뿐 필수가 아니다. "Avoid duplicating information"(이미 보여 준 정보를 반복하지 말 것).

#### Google Maps — 폐점 표시
- <https://support.google.com/maps/answer/10552932> · 확인일 2026-12-04 · 검색 요약 기준(본문 미열람)
- "Temporarily closed" / "Permanently closed" 두 상태를 장소에 표시한다. 오래된 자료([2011 블로그](https://maps.googleblog.com/2011/09/combatting-spammy-closed-listing-labels.html))는 "Not true?" 같은 정정 링크를 폐점 문구 옆에 두었다고 전한다. 지금 화면 모양은 확인하지 못했다.

#### GOV.UK Design System — Back link, Notification banner, Summary list
- Back link <https://design-system.service.gov.uk/components/back-link/>: 페이지 맨 위, `<main>` 앞. 앞 페이지를 "본 그대로의 상태"로 돌려야 한다. JS 없이도 동작하게.
- Notification banner <https://design-system.service.gov.uk/components/notification-banner/>: h1 바로 앞, 한 페이지에 하나, `role="region"` + `aria-labelledby`. 색만으로 의미를 전하지 말고 제목을 붙인다. 다만 페이지 내용 자체에 관한 정보는 본문(inset/warning text)에 두라고 한다.
- Summary list <https://design-system.service.gov.uk/components/summary-list/>: key/value `<dl>`. "Last updated" 같은 메타데이터 예를 든다. 행 구분선이 확대 사용자에게 도움이 된다.
- 모두 확인일 2026-12-04, 본문 직접 읽음.

#### European Coffee Trip
- <https://europeancoffeetrip.com/> · 확인일 2026-12-04 · **열지 못함(403).** 커피 장비(머신·그라인더)·추출 방식을 카페 페이지에 정리하는 매체로 알려져 있으나, 이번 문서에는 근거로 쓰지 않았다.

### 사진 없는 hero를 어떻게 하나 (레퍼런스 종합)
- 좋은 사례는 **빈 사진 자리(placeholder)를 만들지 않는다.** NHS와 Apple compact 카드는 처음부터 텍스트 카드로 설계됐다.
- 시각적 중심은 "이 페이지가 답하는 질문"에 둔다. 우리에게는 에스프레소 상태다. 배지를 키우고 한 문장으로 풀어 쓰면(예: "Espresso on a semi-automatic machine · checked Nov 2026") 사진 없이도 페이지가 무엇에 관한지가 즉시 보인다.
- 지도 썸네일은 F10이 상세의 지도를 뺐고, OSM 타일 정책상 정적 지도 이미지를 만들려면 별도 서비스가 필요해 고려에서 뺐다.

### 이 프로젝트를 위한 선택지

#### 옵션 2-A (추천): "상태 hero" — 사진 없는 텍스트 카드 + 큰 상태 + 한 개의 주요 행동

위에서 아래로(휴대폰)
1. **Back link**(`<main>` 앞, 왼쪽 위, 44 px): "← All cafes" / 「← 一覧へ」. href는 목록의 **마지막 URL 상태**(정렬·역·필터 쿼리)로. JS가 있으면 같은 사이트에서 왔을 때 `history.back()`으로 스크롤 위치까지 복원, 없으면 링크 그대로.
2. **폐점·이전 알림**(해당 시에만, h1 바로 앞, GOV.UK banner 위치·구조): 제목 "This cafe has closed" / 「閉店しました」 + 확인일 + 출처. 이전이면 "Go to the new location" 링크. `role="region"`. 이때 Directions는 숨기거나(폐점) 새 가게로(이전).
3. **머리 블록**(`--surface` 카드): 이름(UI 언어, h1) → 다른 언어 이름(muted, `lang` 속성) → "渋谷駅 · 350 m" 한 줄.
4. **상태 hero**: 배지의 큰 변형(아이콘 24 px, `--text-lg`, 블록 너비) + 아래 한 문장 설명과 출처 한 줄: "Cafe website · checked 2026-11" / 「公式サイト・2026年11月確認」. 오래된 정보면 "Checked over a year ago"를 같은 줄에 붙인다(F3).
5. **주요 행동**: `Directions` 하나를 전체 너비 accent 버튼으로(라벨 옆에 "Google Maps" 표시, NHS 방식). Website / Instagram은 그 아래 보조 버튼 두 개.
6. **How they brew**(h2): 방식마다 한 행 — 방식 이름 / 출처 라벨(링크) / 확인일 / 오래된 정보 표시. GOV.UK summary list 구조(`<dl>`, 행 구분선 `--border`). `premade` 메모는 이 섹션 끝.
7. **체인 블록**(체인일 때): "Tully's Coffee store — about the chain →"(F9 링크) + "체인 전체 정보" 한 줄.
8. **Location**(h2): 주소(복사하기 쉬운 텍스트), 역.
9. **Was it as listed?**(F6) Yes / No 두 버튼 → No이면 "Suggest a correction" 링크(F5). NHS의 "Report an issue" 위치(페이지 끝)와 같다.

장점: 사진 없이도 첫 화면에서 "에스프레소? 어디? 어떻게 가?"가 끝난다. 신뢰 신호(출처·확인일)가 상태 바로 아래 있어 PRD §6의 의도를 앞에 드러낸다. 모두 정적 HTML이고 새 색 토큰이 없다.
단점: 배지 큰 변형과 상세용 행 컴포넌트를 새로 만들어야 한다. 정보가 많은 체인 가게는 길어진다.

#### 옵션 2-B: 2-A + 휴대폰 아래 고정 행동 막대
- 2-A에 더해, 휴대폰에서 `Directions` · `Website`를 화면 아래 고정 막대에 둔다(Google Maps sheet 행동 줄과 비슷, 검색 요약 기준).
- 장점: F6·출처를 읽다가도 바로 길을 연다.
- 단점: 내용이 대부분 한두 화면이라 이득이 작다. 고정 막대가 마지막 행·F6 버튼을 가리지 않게 `scroll-padding-bottom`과 본문 아래 여백이 필요하다(WCAG 2.4.11). iOS 하단 홈 막대와 겹침 처리(`env(safe-area-inset-bottom)`).

#### 옵션 2-C: 표(표 형식) 중심 — Tabelog 店舗基本情報 방식
- 머리는 이름만, 나머지는 전부 한 개의 key/value 표(상태, 방식, 역, 주소, 출처, 확인일).
- 장점: 구현이 가장 쉽고 일본 사용자에게 익숙하다.
- 단점: 원칙 1(상태가 가장 눈에 띔)을 약하게 만든다. 지금의 "밋밋함" 문제를 거의 풀지 못한다.

---

## 화면 3. 빈 화면·로딩 상태 (SC-01 / SC-03)

### 패턴 비교

| 방식 | 레퍼런스 | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 들어오자마자 위치 묻기, 거부·실패 시 다른 화면으로 이동 | PRD F1 현재 문구 | 첫 화면이 바로 "내 주변" | web.dev: 상호작용 없이 띄운 요청은 허용률이 낮다(12% vs 30%). 영구 거부되면 되돌리기 어렵다. 화면이 갑자기 바뀐다 | 갑작스런 페이지 이동은 낭독기 사용자에게 혼란 |
| B. 버튼을 눌렀을 때만 묻기, 그동안 기본 목록 유지, 결과는 같은 자리에서 | [web.dev 권한](https://web.dev/articles/permissions-best-practices), [NHS 약국 찾기](https://www.nhs.uk/service-search/pharmacy/find-a-pharmacy)("Use your location" + 찾는 중/실패/거부 문구), [Google store finder](https://developers.google.com/maps/architecture/ui-kit-store-finder) | 허용률이 높고, 거부해도 다른 길(역 선택)이 바로 옆에 있다. 정적 목록이 이미 보이므로 "빈 화면"이 없다 | PRD F1 변경 필요 | 상태 문구를 `aria-live="polite"` 한 곳으로 |
| C. Skeleton screen / spinner | [NN/g Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/) | 긴 전체 페이지 로딩에 체감 시간을 줄인다 | 우리 목록은 정적 HTML이라 이미 있다. 1초 미만이면 오히려 번쩍여 방해(NN/g) | 회색 블록은 낭독기에 의미 없음(`aria-hidden`) |
| D. 결과 0일 때: 이유 + 다음 행동 하나 | [NN/g Empty states](https://www.nngroup.com/articles/empty-state-interface-design/), PRD F8 | 시스템 상태를 알리고 바로 길을 준다 | 문구를 상황마다 따로 써야 한다 | 메시지는 제목 + 버튼/링크. 색이나 그림만으로 전하지 않는다 |

### 레퍼런스 상세

#### web.dev — Permissions best practices
- <https://web.dev/articles/permissions-best-practices> · 확인일 2026-12-04 · 본문 직접 읽음(저자 Marian Harbach, Thomas Steiner. 날짜는 본문에서 못 찾음)
- 사용자가 페이지와 상호작용한 뒤에만 묻는다. "Use my location" 버튼이 좋은 계기. 먼저 왜 필요한지 설명. 거부되면 Permissions API로 상태를 확인하고 브라우저별 해제 방법을 안내. **대안 입력(주소·우편번호 등)을 늘 제공.**

#### NHS — Find a pharmacy (검색 시작 화면)
- <https://www.nhs.uk/service-search/pharmacy/find-a-pharmacy> · 확인일 2026-12-04 · 본문 직접 읽음(결과 화면은 JS라 못 봄)
- 장소 입력 + "Use your location" 버튼. 찾는 중 문구, "위치를 찾지 못함 + 다시 하거나 입력", "허용하지 않음 + 브라우저 설정에서 바꿀 수 있음"을 각각 따로 둔다. 세 상태 모두 **같은 자리에서 문장으로** 알린다.

#### NN/g — Designing Empty States in Complex Applications
- <https://www.nngroup.com/articles/empty-state-interface-design/> · 확인일 2026-12-04 · 본문 직접 읽음(Kate Kaplan, 2021-09-19)
- 세 지침: 상태를 알리라(빈칸으로 두지 말 것), 배울 단서를 주라, 핵심 과제로 바로 가는 길을 주라. **아직 불러오는 중에 "결과 없음"을 보여 주지 말라.**

#### NN/g — Skeleton Screens 101
- <https://www.nngroup.com/articles/skeleton-screens/> · 확인일 2026-12-04 · 본문 직접 읽음(2023-06-04, 2026-09 재검토)
- 1초 미만이면 아무것도 보이지 않는 편이 낫다. 2–10초 spinner 또는 skeleton, 10초 넘으면 진행 막대. 위치 찾기는 보통 수 초라 "찾는 중" 문구 정도가 맞다.

### 상황별 정리(우리 데이터 기준)

| 상황 | 지금 PRD(F1·F8) | 레퍼런스가 권하는 쪽 |
|---|---|---|
| 첫 방문 | 바로 위치 요청 | 기본 목록(역 순)을 보이고 `Near me` 누를 때 요청(web.dev) |
| 위치 찾는 중 | 5초 넘으면 SC-02로 | 버튼에 "Finding you…" + 목록은 그대로. 5초 넘으면 같은 자리에 "역으로 고르기" 제안 |
| 위치 거부·실패 | SC-02로 이동 | 같은 자리에 이유 + 브라우저 설정 안내 + 역 선택(NHS·web.dev) |
| 1.5 km 안에 없음 | 문구 + 가장 가까운 역 + SC-02 링크 | 동일(NN/g: 이유 + 직접 경로). 지도는 전체 카페를 계속 보여 준다 |
| 필터 결과 0 | 문구 + Clear all filters | 동일. 지도 마커도 0이면 지도 위에 같은 문구 |
| 지도 타일 실패 | "map could not load" | 동일(이미 구현) |
| 상세: 폐점·이전 | 회색 처리 | 회색은 `opacity`가 아니라 `--text-muted`로(대비 AA 유지) |

### 이 프로젝트를 위한 선택지

#### 옵션 3-A (추천): "목록은 늘 있다" — 위치는 버튼으로, 상태는 조작 막대 아래 한 줄로
- 첫 화면은 정적 HTML 목록(By station 순)과 지도. `Near me`를 누를 때만 위치를 묻는다.
- 조작 막대 바로 아래 **상태 줄 하나**(`aria-live="polite"`)가 모든 상황 문구를 맡는다: 찾는 중 / 거부(+ "Allow location in your browser settings" + 역 칩 3개) / 1.5 km 안에 없음(+ 가장 가까운 역 링크) / 필터 0(+ Clear all filters).
- 상태 줄은 `--status-none-bg` + `--status-none-text`(이미 "샘플 안내" 띠에 쓰는 조용한 조합, 8.38:1 / 9.46:1).
- 장점: 화면이 갑자기 바뀌지 않고, 빈 화면이 생기지 않는다. 문구 위치가 하나라 번역·테스트가 쉽다.
- 단점: PRD F1 "첫 방문 시 위치 요청", "거부 시 SC-02로" 변경 필요.

#### 옵션 3-B: PRD 그대로 — 자동 요청, 거부·지연 시 SC-02로 이동
- 장점: 문서 변경 없음. SC-02가 이미 역 선택 화면이라 구현이 단순.
- 단점: web.dev의 허용률 근거와 반대. 영구 거부 위험. 첫 방문자는 무엇을 하는 사이트인지 보기도 전에 권한 창을 본다. 뒤로 가기 시 다시 요청이 뜨는지 처리 필요.

#### 옵션 3-C: 3-A + skeleton 정렬 애니메이션
- 위치를 받는 동안 카드를 skeleton으로 바꾸고, 거리순으로 다시 그린다.
- 장점: "다시 정렬된다"는 것이 눈에 보인다.
- 단점: 목록이 이미 있으니 지우는 것은 손해(NN/g 1초 규칙). 모션 줄이기 대응 필요. 추천하지 않는다.

---

## 이 프로젝트에 적용 (요약)

### 추천 조합: 1-A + 2-A + 3-A
- 공통 이유: 정적 HTML(Astro)과 "JS 없어도 목록·상세는 다 보인다"는 지금 구조를 지킨다. 새 색 토큰이 없다. 사진이 없다는 제약을 "에스프레소 상태가 그림이다"로 바꾼다. 결정은 창업자에게 남긴다.
- 1-A는 F10과 맞고, 3-A와 2-A는 PRD F1(위치 요청 시점)·F3(출처 표시 위치)의 해석·변경이 필요하다.

### 기존 토큰·컴포넌트로 되는 것
- 카드·머리 블록·상태 줄: `--surface`, `--border`, `--radius`, `--space-*`, `--text-muted`(대비 이미 계산됨).
- 선택된 카드·마커: `--accent` 외곽선 3 px(포커스 링과 같은 규칙).
- Directions 주요 버튼: `--accent` + `--accent-text`(6.74:1 / 8.27:1), `.tap`.
- 상태 줄·폐점 알림 배경: `--status-none-bg` / `--status-none-text`.
- 배지 아이콘 3개, `MethodList`, `.button`, `.sr-only`, `prefers-reduced-motion` 전역 규칙.

### 새로 필요한 것
- `EspressoBadge`의 **큰 변형**(상세 hero)과 **짧은 문구 변형**(카드, 특히 EN).
- 상세의 **방식 행 컴포넌트**(방식 / 출처 링크 / 확인일 / 오래됨 표시) — F3 데이터를 처음으로 화면에 올린다.
- 목록 **조작 막대**(segmented `Near me` / `By station`, `Filters`, 개수) + sticky + `scroll-padding-top`.
- **상태 줄**(live region)과 상황별 문구 키(`src/i18n/strings.ts`).
- 데스크톱 **분할 레이아웃**(`.page` 최대 폭 44rem을 목록 페이지에서만 넓힘) + 카드↔마커 `select(id)` 함수(`src/lib/map.ts`에 순수 함수로 두면 테스트 가능), 마커 "선택됨" 스타일(`styles/map.css`).
- 폐점·이전 알림 블록, Back link의 목록 상태 복원.

### 계획서 Done when 문장 후보
- When someone opens the list on a 375 × 667 phone, at least two cafe cards should be visible without scrolling, each showing the name, the espresso badge and the station.
- When someone hovers or focuses a cafe card on a screen 900 px or wider, the matching map marker should show its selected style; when they click a marker, the matching card should be highlighted and scrolled into view (without animation if the user prefers reduced motion).
- When someone opens a cafe page, the espresso status, its source and its checked date should appear above the Directions button, and a method older than 12 months should show "Checked over a year ago / 1年以上前の情報".
- When someone taps "Near me" and denies location, the list should stay on screen and a message in the same place should explain how to allow location and offer the covered stations.

## 열린 질문

1. **위치 요청 시점:** PRD F1은 "첫 방문에 바로 요청, 거부 시 SC-02로 이동"이다. web.dev 근거는 "버튼을 누를 때 요청, 거부해도 같은 화면"이다. F1을 바꿀지?
2. **휴대폰 지도 높이:** 40vh → 30vh 정도로 줄여 카드를 더 보이게 할지. 아니면 옵션 1-B처럼 목록 먼저 + `Map` 전환으로 F10을 바꿀지. 실기기에서 두 안을 나란히 보고 정하는 것을 권한다.
3. **휴대폰에서 카드 → 지도 방향 sync가 필요한가:** 지금 원칙(카드 전체 = 상세 링크)을 지키면 카드를 눌러 지도에서 위치를 보는 길이 없다. 카드에 작은 "On map" 버튼을 둘지(탭 영역 44 px, 카드 안 링크 두 개가 됨).
4. **EN 배지 문구 길이:** 카드에서는 짧은 형("No espresso · drip"), 상세에서는 긴 형을 쓸지. 낭독기는 어느 쪽을 읽을지.
5. **By station 기본 화면의 역 순서:** 역 3곳을 섹션 제목으로 나눌지(역마다 h2), 한 목록에 역 이름만 붙일지.
6. **상세의 Back link:** 다른 사이트(X 게시물 등)에서 바로 들어온 사람에게도 "All cafes"로 보일지, 그때는 "Cafes near Omotesando"처럼 그 카페 역의 목록으로 보낼지.
7. **폐점 카페의 Directions:** 숨길지, 비활성으로 남길지(비활성 버튼은 낭독기·대비 문제가 있어 숨기는 쪽을 권함).
8. 이번에 못 연 European Coffee Trip·Yelp·Wheelmap·Material 3·Apple Sheets·Mobbin은, 필요하면 창업자가 브라우저로 직접 보고 메모를 더해 주면 좋다. 특히 European Coffee Trip의 카페 페이지가 장비·추출 방식을 어떻게 보여 주는지는 상세 화면(2-A)과 가장 가까운 레퍼런스일 수 있다.
