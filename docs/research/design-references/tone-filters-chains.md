# 디자인 레퍼런스: 시각 톤, 필터(F2), 체인 가이드(SC-06), 영어·일본어 UI

Status: 조사 완료 · 확인일: 2026-12-04

관련: [PRD v0.6](../../prd/PRD-v0.6.md) §5, §7(SC-01, SC-06), §8(F2, F9), §10 · [design-system](../../architecture/design-system.md) · `src/styles/tokens.css` · [chains.md](../chains.md) · 이전 레퍼런스 [map-gestures.md](map-gestures.md)

## 결정할 질문

1. **톤:** 토큰과 배지만 있고 시각 방향이 없어 "기본 문서"처럼 보인다. 사진 없이, 휴대폰에서, 두 언어로, 커피답고 차분하고 믿음직한 인상을 주려면 글꼴·색·헤더·장식을 어떻게 정하나?
2. **필터(F2):** 에스프레소 그룹(하나만 또는 없음)과 추출 방식 그룹(여러 개)을 휴대폰에서 어떤 컨트롤로 보여 주고, 결과 수·전체 해제·URL을 어떻게 다루나?
3. **체인 가이드(SC-06):** 체인 10여 개를 로고 없이 어떻게 짧고 비교하기 쉽게 보여 주나?
4. **영어·일본어:** 언어 전환 위치, 영어가 긴 라벨, 일본어 글꼴과 행간을 어떻게 다루나?

## 먼저 알아 둘 것: 이번 조사의 한계

- 이번 조사 도구는 페이지를 **글자로만** 읽는다. 화면 캡처·CSS·이미지를 보지 못했다. 그래서 커피 사이트의 "구조, 헤더, 언어 처리, 사진 비중"은 직접 확인했지만, **실제 글꼴과 색은 확인하지 못했다.** 톤 선택지의 글꼴·색 값은 레퍼런스에서 베낀 것이 아니라, 아래 원칙과 프로젝트 조건으로 이 문서가 새로 제안하는 값이다.
- 아래 "못 읽은 것" 목록에 열지 못한 페이지를 모두 적었다.
- 문서 안의 화면 스케치(코드 블록)에 나오는 체인 메모·개수는 자리 표시(`{n}`)다. 실제 값은 [chains.md](../chains.md)와 시트를 따른다.

## 지금 상태 진단 (코드에서 확인)

"기본 문서처럼 보인다"의 원인을 코드에서 찾으면 이렇다.

- **강조색이 브라우저 기본 링크 파랑과 거의 같다**(`--accent: #1f57b8`). 사람들이 "아무것도 안 꾸민 웹페이지"에서 보는 색이다.
- **글꼴이 전부 시스템 기본**이고, 제목도 24 px / 20 px로 본문과 크기 차이가 작다(`base.css` h1, h2). 위계가 약하다.
- **헤더에 정체성이 없다.** 굵은 글자 사이트 이름 + pill 버튼 하나(`Base.astro`). 로고, 기호, 색 띠가 없다.
- **카드가 흰 상자 + 회색 테두리**뿐이다(`CafeCard.astro`). 배지만 색이 있어서 배지가 "떠" 보인다.
- 좋은 점: 따뜻한 회색 배경(`#fbfaf7`), 상태 배지 3종(채움/테두리/중립), 직접 그린 아이콘 3개(포터필터·버튼·드리퍼)는 이미 방향이 맞다. **이것을 버리지 않고 키우는 방향**이 비용이 가장 적다.

---

## 1. 시각 톤

### 패턴 비교

| 방식 | 레퍼런스(링크) | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| 사진 중심 브랜드 사이트(큰 히어로 사진, 상품 그리드) | [Fuglen Tokyo](https://fuglencoffee.jp/), [Blue Bottle 일본 스토어](https://store.bluebottlecoffee.jp/), [ONIBUS COFFEE](https://onibuscoffee.com/), [Chevron Coffee Roasters](https://chevroncoffee.jp/) | 분위기를 사진이 다 만든다 | 우리는 사진을 쓰지 않는다. 사진 없이 이 구조만 따라 하면 빈 상자가 된다 | 사진 위 글자는 대비 관리가 어렵다 |
| 극소 텍스트 + 로고 이미지 | [Koffee Mameya](https://koffee-mameya.com/) | 매우 조용하고 고급스럽다 | 정보가 거의 없는 사이트에만 맞다. 우리는 목록·필터·지도가 있는 도구다. 글자를 이미지로 넣으면 번역·낭독이 어렵다 | 이미지 글자는 확대·낭독·번역에 불리 |
| 섹션 머리말 + 텍스트 중심, 두 언어를 한 페이지에 쌓기 | [GLITCH COFFEE](https://www.glitchcoffee.com/), Chevron | 사진이 적어도 성립. 영어 대문자 섹션 제목이 "로스터리" 인상을 준다 | 두 언어를 쌓으면 휴대폰에서 길어진다. 우리는 `/en/` `/ja/`로 이미 나눴다 | 대문자 영어는 길면 읽기 어렵다. 짧은 라벨에만 |
| 편집 매체형(카드 + 제목 위계 + 날짜·저자) | [Sprudge](https://www.sprudge.com/), [Brian's Coffee Spot 도쿄](https://www.brian-coffee-spot.com/tokyo/) | 제목 위계로 신뢰감. 정보가 많아도 정돈됨 | 광고·썸네일 의존. 우리는 썸네일이 없다 | 제목 구조(h1–h3)가 분명하면 낭독기 탐색이 쉽다 |
| 일본 갤러리의 커피 사이트 태그 경향 | [MUUUUU.ORG 카페·레스토랑](https://muuuuu.org/category/industry/restaurant), [Chevron 항목](https://muuuuu.org/industry/restaurant/14388.html) | 커피 로스터 사이트가 "ナチュラル, ミニマル・シンプル, ベージュ系 + 차가운 색 하나"로 분류된 사례가 있다 | 태그 몇 개는 경향의 근거일 뿐 규칙이 아니다 | — |

### 레퍼런스 상세

#### Fuglen Tokyo
- <https://fuglencoffee.jp/> · 확인일 2026-12-04 · 페이지 글자 직접 확인(이미지·CSS는 못 봄)
- 가운데 SVG 글자 로고, 대문자 영어 메뉴. 언어는 메뉴의 "LANGUAGE" 드롭다운에 "ENGLISH / 日本語"를 각 언어 표기로 둔다. 국가·통화 선택은 따로 둔다.
- 사진이 주인공이고 글자는 짧다. **언어 이름을 그 언어로 쓰고, 국가 선택과 섞지 않는 점**은 우리에게 그대로 맞다.

#### Blue Bottle Coffee 일본 스토어
- <https://store.bluebottlecoffee.jp/> · 확인일 2026-12-04 · 글자 직접 확인
- 일본어 단일 사이트에 "COFFEE", "SHOP NOW" 같은 영어 라벨을 섞는다. 언어 전환은 없다. 히어로 캐러셀과 상품 사진 중심.
- 우리에게 쓸 점은 적다. 영어 대문자 라벨을 일본어 사이트의 "장식"으로 쓰는 일본 커피 사이트의 흔한 방식을 확인한 정도.

#### ONIBUS COFFEE
- <https://onibuscoffee.com/> · 확인일 2026-12-04 · 글자 직접 확인
- 큰 영어 워드마크 + 짧은 영어 태그라인, 본문은 일본어. 메뉴에 "Brewing Methods" 그룹이 따로 있다(추출 방식을 정보 축으로 다룬다). 언어 전환 없음, 통화 선택만 있다.

#### GLITCH COFFEE & ROASTERS
- <https://www.glitchcoffee.com/> · 확인일 2026-12-04 · 글자 직접 확인
- 한 페이지에 대문자 영어 섹션 제목(밑줄 장식)으로 CONCEPT / BEANS / LOCATION 등을 나누고, 섹션 안에 일본어와 영어 문단을 쌓는다. 사진은 상품·매장에만.
- **섹션 제목을 짧은 영어 대문자 + 가는 선**으로 표시하는 방식은 사진 없이도 "커피 로스터" 인상을 만든다. 우리 톤 B의 섹션 라벨 근거.

#### Koffee Mameya
- <https://koffee-mameya.com/> · 확인일 2026-12-04 · 글자 직접 확인
- 로고, 매장 사진 하나, 지점 링크 몇 개뿐인 한 열 페이지. 글자도 대부분 이미지.
- 극단적 절제의 예. 도구형 사이트에는 맞지 않지만, "장식을 더하는 대신 빼서 고급스럽게"의 상한선을 보여 준다.

#### Chevron Coffee Roasters (+ MUUUUU.ORG 항목)
- 사이트 <https://chevroncoffee.jp/>, 갤러리 <https://muuuuu.org/industry/restaurant/14388.html> · 확인일 2026-12-04 · 둘 다 글자 직접 확인
- 영어 위주, 일본어는 번역이 아니라 현지화한 문장. 짧은 줄과 의도적인 줄바꿈.
- 갤러리 태그: カラー "ブルー系, ベージュ系", テイスト "ナチュラル, ミニマル・シンプル, ベタ塗, 特殊なWebフォント使用". **베이지 바탕 + 차가운 색 하나**가 일본 커피 로스터 사이트에서 쓰인다는 근거 하나(경향일 뿐).

#### Sprudge / Brian's Coffee Spot
- <https://www.sprudge.com/>, <https://www.brian-coffee-spot.com/tokyo/> · 확인일 2026-12-04 · 글자 직접 확인
- Sprudge: 가운데 로고, 큰 리드 기사 + 카드 그리드, 굵은 제목·날짜·저자. City Guides가 메뉴 한 항목.
- Brian's Coffee Spot 도쿄: 카페마다 "이름 제목 → 작은 정사각 썸네일 → 요약 → 더 읽기", 가로줄로 구분, 지도 섹션으로 건너뛰는 앵커 링크. **목록 항목을 상자 대신 가로줄로 나누는** 편집형 목록의 예.

#### Fonts In Use — Ishida Coffee 포장
- <https://fontsinuse.com/uses/38195/ishida-coffee-packaging> · 확인일 2026-12-04 · 직접 확인
- 삿포로 로스터의 포장. 라틴 글꼴 하나를 절제해서 쓰고, "Coffee"만 이탤릭. 일본 커피 브랜드가 **라틴 글꼴 하나로 성격을 내는** 예(포장이라 웹은 아님).

#### 일본어 웹 글꼴 비용 (Google Fonts, Fontsource)
- [Google Fonts 일본어 지원 발표(2018-09-28)](https://developers.googleblog.com/en/google-fonts-launches-japanese-support/) · 확인일 2026-12-04 · 직접 확인
  - 일본어 글꼴을 사용 빈도로 잘게 나눠(`unicode-range`) 페이지에 나온 글자가 든 조각만 받게 한다. 전체 글꼴을 보내는 것보다 약 80% 적은 바이트라고 밝힌다. 그래도 **조각 여러 개 + 외부 도메인 요청**이 생긴다.
- [web.dev: An API for fast, beautiful web fonts](https://web.dev/articles/api-for-fast-beautiful-web-fonts) (검색 요약 기준): 같은 방식의 설명.
- Google Fonts CSS API로 직접 확인(2026-12-04): `BIZ UDPGothic`, `Zen Kaku Gothic New`, `IBM Plex Sans JP`, `LINE Seed JP`(400/700), `Shippori Mincho`(500) 모두 제공된다. 이번 요청의 응답에는 `unicode-range` 조각이 보이지 않았는데, 이는 조사 도구의 브라우저 식별 때문일 수 있어 판단 근거로 쓰지 않는다.
- [Fontsource Noto Sans JP](https://fontsource.org/fonts/noto-sans-jp) · 직접 확인: OFL-1.1, 가변 글꼴(100–900). npm으로 받아 **자체 호스팅**할 수 있다(외부 요청 없음).
- 파일 크기는 이번에 직접 재지 못했다. 일본어 글꼴은 글자 수가 많아 라틴 글꼴보다 훨씬 크다는 것만 확실하다. 채택한다면 빌드에서 **사이트에 실제로 쓰인 글자만 남기는 서브셋**을 만들고 크기를 재야 한다.

#### Windows의 游ゴシック 가늘게 보이는 문제
- [neos21 poc-perfect-yu-gothic](https://neos21.github.io/poc-perfect-yu-gothic/), [Qiita 글](https://qiita.com/unagi-man/items/f309ffc0c661ef81c4e7) (검색 요약 기준, 개인 블로그·Qiita) · 확인일 2026-12-04
- `"Yu Gothic"`만 지정하면 Windows에서 가는 Regular가 잡혀 흐리게 보인다는 보고가 많다. 우리 스택은 `"Yu Gothic UI"`를 쓰므로 영향이 적을 수 있지만, Windows 실기기에서 한 번 봐야 한다.

### 이 프로젝트의 선택지 (톤)

세 안 모두 **상태 배지 3색(반자동 초록 채움, 전자동 호박색 테두리, 없음 회색)은 유지**한다. 배지가 페이지에서 가장 강해야 한다는 원칙 1이 톤보다 우선이다. 아래 색 값은 제안값이다. 대비 수치는 이 문서에서 WCAG 상대 휘도로 직접 계산한 **라이트 모드 일부 쌍**뿐이다. 다크 값과 나머지 쌍은 채택할 때 `design-system.md` 표처럼 다시 계산해야 한다.

#### 톤 A — "깃사텐 메뉴판"(Kissaten menu): 따뜻한 종이 + 명조 제목

떠올릴 그림: 오래된 찻집의 종이 메뉴. 크림색 종이, 짙은 갈색 잉크, 제목만 세리프·명조.

- **글꼴:** 제목 = 라틴 세리프 1종(예: Newsreader, Source Serif 4 같은 OFL 가변 세리프) + 일본어 명조 1종(예: Shippori Mincho 500). 본문·UI = 지금 시스템 고딕 그대로.
- **색 역할(라이트):**
  - `--bg` 종이 `#f4ede1` · `--surface` 카드 `#fbf7f0`
  - `--text` 잉크 `#2b1f17`
  - `--text-muted` `#6a5f55`
  - `--accent` 오래된 붉은 갈색(oxblood) `#7a2e2a` — `--bg` 위 약 8.6:1
  - `--rule` 가는 선 `#d8ccb8`(장식용)
- **배지:** pill 대신 모서리 4 px의 "도장" 모양. 반자동은 채움, 전자동은 테두리, 없음은 점선 테두리 + 회색 글자(점선은 장식이고 의미는 글자가 전한다).
- **카드:** 테두리 없이 종이 위 `--surface` 면. 카페 이름은 세리프/명조 20 px, 아래에 다른 언어 이름 14 px muted. 역·거리는 오른쪽 정렬 숫자.
- **헤더:** 사이트 이름을 세리프로, 앞에 작은 드리퍼 아이콘. 헤더 아래 가는 이중선.
- **장점:** 가장 "커피·찻집"답고 따뜻하다. 템플릿 느낌에서 가장 멀다.
- **단점:** 웹 글꼴 2종(일본어 명조는 서브셋 필수). design-system의 "웹 글꼴 안 씀" 원칙을 바꿔야 한다. 붉은 강조는 "오류·폐점"과 헷갈릴 수 있어 폐점 표시는 회색으로 유지해야 한다. 회고풍이라 "최신 정보"의 신뢰감은 조금 약하다.

#### 톤 B — "로스터 라벨"(Roaster label): 시스템 글꼴 + 선·라벨·아이콘으로 성격 내기 · 추천

떠올릴 그림: 원두 봉투의 라벨. 밝은 종이 바탕에 굵은 글자, 가는 선으로 칸을 나누고, 작은 대문자 라벨("ESPRESSO", "STATION")이 붙어 있다.

- **글꼴:** 웹 글꼴 없음(지금 원칙 유지). 성격은 글꼴이 아니라 **크기 대비, 굵기, 숫자, 선**으로 낸다.
  - 제목 크기 위계 키우기: h1 28–32 px / 800, 카페 이름 18–20 px / 700, 라벨 12–13 px / 700 + 영어만 대문자·자간 0.06em.
  - 거리·매장 수 등 숫자는 `font-variant-numeric: tabular-nums`.
  - 일본어는 대문자가 없으므로 라벨을 같은 크기·굵기로 두고 자간은 넓히지 않는다(대문자 변환은 `:lang(en)`에만).
- **색 역할(라이트):**
  - `--bg` 원두 봉투 종이 `#f6f1e9` · `--surface` `#fffdf9`
  - `--text` 로스트 잉크 `#2a211b` — `--bg` 위 약 14.4:1
  - `--text-muted` `#6a5f55` — 약 6.0:1
  - `--accent` 쪽빛(藍, indigo) `#2d4f86` — 약 7.4:1. 초록·호박색 배지와 겹치지 않고, 기본 링크 파랑보다 어둡고 회색기가 있어 "기본값" 느낌이 덜하다
  - `--rule` `#ddd3c4`(장식용 가는 선)
- **배지:** 지금 배지 유지하되 아이콘을 18 px로 키우고 모서리를 6 px로(라벨 모양). 반자동 채움 / 전자동 테두리 / 없음 중립은 그대로.
- **카드:** 상자 대신 **가로줄로 나눈 목록 행**(Brian's Coffee Spot처럼). 행 하나 = 이름(굵게) → 배지 → 방식 칩 → "STATION 表参道 · 350 m" 한 줄. 행 전체가 링크(지금 구조 유지). 왼쪽에 상태색 3 px 막대를 더하면 훑을 때 상태가 먼저 보인다(색만으로 구분하지 않도록 배지 글자는 그대로).
- **헤더:** 사이트 이름 워드마크(이름이 정해지면 SVG로) + 그 아래 **상태 범례 띠**: 세 아이콘과 짧은 이름 "Semi-auto · Full-auto · Drip only". 장식이 아니라 사이트가 무엇을 하는지 첫 화면에서 알려 주는 "기능하는 일러스트"다.
- **일러스트:** 사진 대신 지금 아이콘 3개를 같은 선 굵기로 크게(48–64 px) 그린 버전을 빈 상태(F8), 404, About에 쓴다. 새 그림은 그 3개 + 지도 핀 정도로 한정.
- **장점:** 추가 다운로드 0, 외부 요청 0(지금 원칙 유지). 정적 사이트·휴대폰·두 언어 모두 지금 구조에서 토큰 값과 CSS만 바꾸면 된다. 배지가 여전히 가장 강하다.
- **단점:** A보다 덜 "감성적"이다. 성격이 미묘해서 간격·크기를 잘못 잡으면 다시 "기본 문서"로 보인다. 워드마크는 이름이 정해질 때까지 임시다.

#### 톤 C — "역 안내판"(Station signage): 흑백 + 상태색만 컬러

떠올릴 그림: 역 구내 안내판. 흰 바탕에 아주 굵은 고딕, 검은 띠, 화살표. 페이지에서 색이 있는 것은 상태 배지뿐.

- **글꼴:** 일본어 = BIZ UDPGothic(모리사와의 UD 고딕, Google Fonts 제공, 서브셋 자체 호스팅) 또는 시스템 고딕 굵게. 라틴 = 시스템 sans 800.
- **색 역할(라이트):**
  - `--bg` `#ffffff` · `--surface` `#f3f3f1`
  - `--text` `#16181b`
  - `--text-muted` `#55585d`
  - `--accent` = 글자색(선택 상태는 검은 칩에 흰 글자로 반전). 링크는 밑줄로 구분
  - `--band` 헤더 띠 `#16181b`, 위 글자 `#ffffff`
- **배지:** 지금 배지 그대로. 이 안에서는 배지가 유일한 색이라 가장 강하게 보인다.
- **카드:** 이름 아주 굵게, 역 이름은 검은 바탕 흰 글자의 작은 "역 표지" 칩. 실제 철도 회사의 노선색·역 번호 표지 디자인은 **따라 하지 않는다**(브랜드 모방이 된다).
- **장점:** 원칙 1(상태가 가장 눈에 띈다)을 가장 강하게 지킨다. 역 기준 정렬(SC-02)과 개념이 맞는다. 대비가 매우 높다.
- **단점:** 커피 느낌이 가장 약하다. 교통 앱처럼 보일 수 있다. 검은 띠·반전 칩을 다크 모드에서 다시 설계해야 한다. UD 고딕을 쓰면 A와 같은 글꼴 비용이 생긴다.

#### 톤 비교 요약

| | A 깃사텐 메뉴판 | B 로스터 라벨 | C 역 안내판 |
|---|---|---|---|
| 커피다움 | 가장 강함 | 중간 | 약함 |
| 글꼴 비용 | 웹 글꼴 2종(일본어 서브셋 필요) | 0 | 0 또는 1종 |
| design-system 원칙 변경 | "웹 글꼴 안 씀" 변경 | 없음 | 없음(시스템 고딕일 때) |
| 배지 존재감 | 중간(종이·세리프와 경쟁) | 강함 | 가장 강함 |
| 다크 모드 손품 | 중간 | 적음 | 많음 |
| 템플릿 느낌에서 거리 | 멀다 | 중간(디테일에 달림) | 멀다 |

**추천: 톤 B.** 지금 원칙(웹 글꼴 없음, 강조색 하나, 상태가 가장 강함)을 바꾸지 않고 "기본 문서" 문제의 원인(기본 파랑, 약한 위계, 정체성 없는 헤더, 흰 상자 카드)을 하나씩 직접 고친다. 비용은 토큰 값과 CSS뿐이다. 써 보고 부족하면 **A의 라틴 세리프 하나만 워드마크·h1에 더하는** 단계적 길이 열려 있다(라틴 글꼴은 일본어보다 훨씬 작다). 결정은 창업자 몫이다. 세 안을 같은 카드 한 장으로 미리보기로 만들어 휴대폰에서 비교하는 것을 권한다.

---

## 2. 필터 (F2)

### 패턴 비교

| 방식 | 레퍼런스(링크) | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 가로 칩 줄(즉시 적용) | [Material Web filter chip](https://github.com/material-components/material-web/blob/main/docs/components/chip.md), [eBay Playbook filtering](https://playbook.ebay.com/design-system/patterns/filtering-patterns), [Baymard promoted filters](https://baymard.com/blog/promoting-product-filters), [Mobbin chip 화면 목록](https://mobbin.com/explore/mobile/ui-elements/chip) | 한 번 탭으로 적용. 공간이 적다. 지도 앱에서 익숙한 모양 | 휴대폰에 2–3개만 한 줄에 들어간다(Baymard). 가로 스크롤은 뒤쪽 칩을 못 본다. "하나만 고르기"(에스프레소)와 "여러 개"(방식)가 같은 모양이라 규칙이 안 보인다 | 칩 묶음에 이름(`aria-label`)이 필요하다(Material Web). 토글은 `aria-pressed`, 라벨은 상태와 무관하게 고정([APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)) |
| B. 세그먼트(에스프레소) + 칩(방식, "More methods" 안) | [Apple HIG Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls), [APG Radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), eBay Playbook | 주축(에스프레소)이 항상 보이고, "하나만"이라는 규칙이 모양으로 드러난다. PRD의 "Espresso group shown first" + "More methods"와 1:1로 맞는다 | 세그먼트 라벨은 짧아야 한다(HIG: 명사, 비슷한 길이). 영어 "Hand-made espresso only"는 1/3 폭에 안 들어간다. "없음"을 고를 칸("All")이 하나 더 필요하다 | 라디오 그룹은 한 번 고르면 "선택 없음"으로 못 돌아간다(APG). 그래서 "All" 칸이 접근성상으로도 필요하다. 네이티브 `<input type=radio>`로 화살표 키가 공짜 |
| C. "Filters" 버튼 → 바텀 시트(일괄 적용, "Show 12 cafes") | eBay Playbook(시트 + 개수 든 적용 버튼), [NN/g Mobile faceted search](https://www.nngroup.com/articles/mobile-faceted-search/), [NN/g Applying filters](https://www.nngroup.com/articles/applying-filters/), [MoJ Filter a list](https://design-patterns.service.justice.gov.uk/patterns/filter-a-list/) | 그룹이 늘어도 버틴다. 적용 버튼에 결과 수를 넣을 수 있다 | 주축이 탭 한 번 뒤로 숨는다. 필터 5–6개짜리 사이트에는 과하다. 시트는 포커스 가두기·닫기·Esc가 필요 | `<dialog>`로 상당 부분 해결되지만 구현·테스트 부담이 가장 크다 |
| (참고) 링크 목록형 조건 | [食べログ 목록](https://tabelog.com/tokyo/A1303/A130301/R4698/rstLst/CC03/), [GOV.UK 검색](https://www.gov.uk/search/news-and-communications) | 조건이 모두 URL이라 공유·SEO에 강하다. 결과 수가 크게 보인다 | 食べログ는 적용된 조건 요약·해제 버튼이 안 보였다. 휴대폰에서 길다 | GOV.UK는 "N results" + "Clear all filters" 링크로 단순 |

### 레퍼런스 상세

#### Material Web — filter chip
- <https://github.com/material-components/material-web/blob/main/docs/components/chip.md> · 확인일 2026-12-04 · 직접 확인
- 필터 칩은 "체크박스나 토글 버튼의 대안". 칩은 항상 묶음(chip set) 안에 두고, 묶음은 툴바처럼 동작하며 `aria-label`로 이름을 붙인다.
- Material 3 공식 가이드(<https://m3.material.io/components/chips/guidelines>, <https://m3.material.io/components/segmented-buttons/guidelines>)는 JS로만 그려져 **본문을 읽지 못했다.**

#### Apple HIG — Segmented controls
- <https://developer.apple.com/design/human-interface-guidelines/segmented-controls> (본문은 같은 문서의 JSON 데이터로 읽음) · 확인일 2026-12-04
- iPhone에서 세그먼트는 약 5개 이하, 크기를 비슷하게, 라벨은 명사, 글자와 아이콘을 섞지 말 것. 관련된 선택지가 "보기나 상태"를 바꿀 때 쓴다.
- 우리 에스프레소 그룹(3칸)은 개수는 맞지만 영어 라벨 길이가 문제다. 아래 짧은 라벨 제안 참고.

#### eBay Playbook — Filtering patterns
- <https://playbook.ebay.com/design-system/patterns/filtering-patterns> · 확인일 2026-12-04 · 직접 확인
- 칩 = 자주 쓰는 우선순위 높은 필터, 즉시 적용. 패널·시트 = 여러 개를 고른 뒤 명시적 적용, 적용 버튼에 결과 수를 숫자로.
- 선택 후에도 칩 라벨과 위치를 바꾸지 않는다. 칩 하나로 바로 지울 수 있으면 "전체 해제"는 생략 가능하지만, 필터 없는 화면으로 돌아가는 길은 둔다.

#### Baymard — Promoted filters (2023-11-21), Applied filters (2020-10-06, 2026-05-13 갱신)
- <https://baymard.com/blog/promoting-product-filters>, <https://baymard.com/blog/how-to-design-applied-filters> · 확인일 2026-12-04 · 공개 본문 직접 확인
- 휴대폰 한 줄에는 2–3개만 들어간다. 넘치면 가로 스크롤 + 잘린 마지막 칩이나 흐림으로 "더 있음"을 보여 준다.
- 적용된 필터를 목록 위에 보여 주고, 각각 바로 지울 수 있게 한다. **"Filter (3)"처럼 개수만 보여 주는 것은 피하라**고 한다.

#### NN/g — Applying filters, Mobile faceted search
- <https://www.nngroup.com/articles/applying-filters/>, <https://www.nngroup.com/articles/mobile-faceted-search/> · 확인일 2026-12-04 · 본문 요약을 읽음
- 결과가 1초 안에 나오면 즉시 적용(interactive)이 탐색에 좋다. 느린 서버 왕복이 있는 휴대폰에서는 일괄 적용을 권한다. 결과 수는 항상 보이게.
- 우리는 정적 페이지에서 **브라우저 안에서 수십 개를 거르므로 즉시 반영**된다. 일괄 적용을 고를 이유(서버 왕복)가 없다.

#### MoJ Design System — Filter a list
- <https://design-patterns.service.justice.gov.uk/patterns/filter-a-list/> · 확인일 2026-12-04 · 직접 확인
- 적용된 필터를 그룹별 "지울 수 있는 태그"로 보여 주고, 각 태그에 숨은 글자 "Remove this filter", 머리에 "Clear filters" 링크. 휴대폰에서는 "Show filter"로 접는다. 상태는 "To be reviewed".

#### GOV.UK 검색 결과 / 食べログ 목록
- <https://www.gov.uk/search/news-and-communications>, <https://tabelog.com/tokyo/A1303/A130301/R4698/rstLst/CC03/> · 확인일 2026-12-04 · 글자 직접 확인
- GOV.UK: "N results" 문장과 "Clear all filters" 링크. 단순하다.
- 食べログ: 조건이 경로·쿼리에 들어간다(`cond…`, `?SrtT=…`). 결과 수 "全 N 件". 조건 요약·해제 버튼은 보이지 않았다. **URL 상태는 일본 사용자에게 익숙**하다는 근거.

#### WCAG 4.1.3 Status messages
- <https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html> · 확인일 2026-12-04 · 직접 확인
- 검색 후 "5 results returned"를 status 역할로 알리는 예가 있다. 결과 수 문장에 `role="status"`를 붙이면 필터를 바꿀 때 낭독기가 새 개수를 읽는다.

#### Airbnb, Google Maps, Retty, Mobbin, Page Flows
- Google Maps: [도움말](https://support.google.com/maps/answer/3092445?hl=en)은 가격·영업시간 필터가 있다고만 하고 화면 위치는 말하지 않는다. 결과 위 칩 줄은 검색 요약·2차 보도 기준.
- Airbnb: [Baymard 예시](https://baymard.com/ecommerce-design-examples/filtering-options/19315-airbnb)는 제목만 보이고 본문을 못 읽었다. 2021 "Filter bar" 발표는 검색 요약 기준.
- Retty: 시도한 목록 URL이 404였다.
- Mobbin chip 페이지: 화면 제목 목록(예: 매장 필터 적용 화면)은 읽혔지만 이미지는 로그인·이미지라 못 봤다. Page Flows: "Filtering & Sorting" 흐름 목록은 보이지만 녹화는 유료.

### 이 프로젝트의 선택지 (필터)

#### 필터 A — 칩 한 줄
`[Any espresso] [Hand-made only] [Hand drip] [Siphon] [More…]` 가로 스크롤. 에스프레소 두 칩은 JS로 서로 배타.
- 좋음: 가장 작다. 지도 바로 아래에 한 줄.
- 나쁨: 375 px에서 2–3개만 보인다. "하나만"과 "여러 개"가 같은 모양. "선택 없음"으로 돌아가려면 선택된 칩을 다시 눌러야 하는데, 이것을 모르는 사람이 많다.

#### 필터 B — 에스프레소 세그먼트 + "More methods" 안의 칩 · 추천
```
Espresso   [ All | Any | Hand-made ]          ← 라디오 3칸, 기본 All
[More methods ▾]                               ← <details>, 켜진 개수 표시 "More methods · 2"
   Hand-brewed  [Hand drip] [Siphon] [French press] [AeroPress]   ← 체크박스 칩, 줄바꿈
   [ ] Hide batch-brew-only
{n} cafes · Clear filters                      ← role="status", 필터가 켜졌을 때만 Clear
```
- 좋음: PRD F2 구조(에스프레소 먼저, 나머지는 More methods 뒤)와 그대로 맞다. 규칙이 모양으로 보인다(세그먼트 = 하나, 칩 = 여러 개). 네이티브 라디오·체크박스라 키보드·낭독기가 공짜다.
- 나쁨: 세그먼트 라벨을 짧게 줄여야 한다. "More methods"가 닫혀 있으면 켜진 방식 필터가 안 보인다 → **닫혀 있어도 켜진 칩은 요약 줄 아래에 지울 수 있는 칩으로 보여 준다**(Baymard: 개수만 보여 주지 말 것).
- 정적 사이트 메모: 필터링은 브라우저에서 즉시. 상태는 `history.replaceState`로 URL에 쓴다(뒤로 가기를 필터 단계마다 쌓지 않음). JS가 없으면 필터 줄을 숨기고 전체 목록을 보여 준다(서버가 없어 GET 폼으로 거를 수 없다).

#### 필터 C — "Filters" 버튼 + 바텀 시트
`[Filters · 2]` → 시트 안에 모든 그룹 → `[Show {n} cafes]`.
- 좋음: 그룹이 늘어나도 된다(나중에 "영업 중" 등).
- 나쁨: 주축이 숨는다. 필터 5–6개에는 과하다. `<dialog>`·포커스·Esc·스크롤 잠금 테스트가 필요하다.

**추천: 필터 B.** 이 사이트의 존재 이유가 에스프레소 축이라 항상 보여야 하고, 필터 수가 적어 시트가 필요 없다. 브라우저 안에서 즉시 거르므로 "적용" 버튼도 필요 없다.

#### 라벨 제안 (세그먼트는 짧게, 전체 이름은 그룹 머리와 상세 페이지에)

직접 쓴 문구 후보다. 일본어는 창업자 번역으로 바꾼다(PRD §10).

| 키(제안) | EN | JA | 메모 |
|---|---|---|---|
| `filterEspresso` (그룹 이름) | Espresso | エスプレッソ | 세그먼트 앞 라벨, `<legend>` |
| `filterEspressoAll` | All | すべて | 기본값 |
| `filterEspressoAny` | Any | あり | "Any espresso" — 전자동 포함 |
| `filterEspressoSemi` | Hand-made | 手動 | 반자동·레버. 처음 보는 사람을 위해 그룹 아래 한 줄 설명 또는 `aria-describedby` |
| `filterMore` | More methods | ほかの淹れ方 | `<summary>` |
| `filterHideBatch` | Hide batch-brew-only | マシンドリップのみを除く | |
| `resultCount` | {n} cafes / 1 cafe | {n}件 | `role="status"` |
| `clearFilters` | Clear filters | 条件をクリア | 필터가 켜졌을 때만 |

- 영어 "Hand-made"가 반자동의 뜻으로 충분히 통하는지는 열린 질문이다(일본어 "手動"도 같음).
- URL: PRD 예는 `f=siphon`뿐이다. 에스프레소 그룹 키(예: `e=any|semi`)와 여러 방식의 구분자(예: `f=siphon,hand_drip`)를 정해야 한다.

---

## 3. 체인 가이드 (SC-06)

### 패턴 비교

| 방식 | 레퍼런스(링크) | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 한 줄 요약 목록(행 = 체인) | [Carbon Structured list](https://carbondesignsystem.com/components/structured-list/usage/), [GOV.UK Summary list](https://design-system.service.gov.uk/components/summary-list/) | 휴대폰 한 열에 그대로. 10여 개도 한두 화면. 우리 카페 목록 행과 같은 부품 | 열 단위 비교("드립 되는 곳만")가 약하다 | 목록 `<ul>` + 행 링크. 가장 단순 |
| B. 비교표(행 = 체인, 열 = 속성) | [NN/g Comparison tables](https://www.nngroup.com/articles/comparison-tables/), [Coffee Without Limits 도쿄 체인 글](https://coffeewithoutlimits.com/coffee-chains-in-tokyo), [Adrian Roselli 반응형 표](https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html) | "어느 체인이 에스프레소 머신이 있나"를 한눈에. 여행자가 공유하기 좋다 | NN/g: 비교표는 5개 이하·휴대폰에선 2개쯤에 맞다. 우리 체인 수는 그 두세 배. 가로 스크롤 필요 | 네이티브 `<table>` + `<caption>` + 스크롤 영역(`role="region"`, `tabindex="0"`, 이름) |
| C. 체인마다 카드/섹션(사진·로고 포함) | [Japanese Taste 체인 글](https://japanesetaste.com/blogs/japanese-taste-blog/10-best-coffee-chains-in-japan-how-to-order-like-a-local), [Tokyo Weekender 체인 글](https://www.tokyoweekender.com/food-and-drink/japanese-coffee-chains-instead-of-starbucks/) | 읽을거리로 풍부하다 | 사진에 기대는 형식. 길다. 우리는 사진·로고를 쓰지 않는다 | — |

### 레퍼런스 상세

#### NN/g — Comparison tables
- <https://www.nngroup.com/articles/comparison-tables/> · 확인일 2026-12-04 · 본문 요약을 읽음
- 비슷한 선택지 몇 개를 여러 속성으로 고를 때 쓴다. 5개 이하, 휴대폰에서는 2개 정도, 많으면 필터로 좁혀라. 머리 행 고정.
- 우리 상황은 "고르기"보다 "알아 두기"에 가깝고 체인이 10개 이상이라, 표를 쓰더라도 **체인을 행으로** 눕히고 속성(열)을 3–4개로 줄여야 한다.

#### Coffee Without Limits — 도쿄 커피 체인 글
- <https://coffeewithoutlimits.com/coffee-chains-in-tokyo> · 확인일 2026-12-04 · 글자 직접 확인
- 글머리에 "In short" 요약(드립에 좋은 곳, 에스프레소에 좋은 곳…) → 한눈 표(순위, 체인, best for, 주문, 드립 가격, 매장 수) → 체인별 섹션. 본문에 체인 로고는 없다.
- **요약 → 표 → 상세** 3단 구조가 우리 SC-06 목록 → 체인 페이지 구조와 같다. 다만 우리 "best for"는 의견이 아니라 출처 있는 사실(에스프레소 상태, 방식)이어야 한다.

#### Japanese Taste / Tokyo Weekender — 체인 소개 글
- 링크는 표 참고 · 확인일 2026-12-04 · 글자 직접 확인
- 둘 다 체인마다 제목 + 사진 + 산문. 비교표 없음. 속성(분위기, 메뉴, 와이파이, 가격)이 체인마다 들쑥날쑥하다. Tokyo Weekender는 로고를 그림으로 보여 주지 않는다.
- 반면교사: 속성이 일정하지 않으면 비교가 안 된다. 우리 체인 페이지는 **모든 체인이 같은 칸**(PRD F9 목록)을 갖는다.

#### Carbon Structured list / GOV.UK Summary list
- <https://carbondesignsystem.com/components/structured-list/usage/>, <https://design-system.service.gov.uk/components/summary-list/> · 확인일 2026-12-04 · 직접 확인
- Carbon: 단순한 묶음을 훑거나 기능·요금제를 비교할 때 structured list, 복잡하면 data table.
- GOV.UK: 키–값 행. 같은 종류의 목록이 여러 개면 제목 달린 "summary card". 체인 **상세 페이지**의 사실 목록(에스프레소 상태 / 다른 방식 / 메모 / 출처)에 그대로 맞는 모양.

#### Adrian Roselli — Under-engineered responsive tables (2020-11-17, 2026-10-05 갱신)
- <https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html> · 확인일 2026-12-04 · 직접 확인
- 표를 CSS로 카드처럼 바꾸지 말고, 네이티브 표를 `role="region"` + `aria-labelledby`(caption) + `tabindex="0"` + `overflow: auto` 상자에 넣어라. 포커스 테두리 3:1.

### 이 프로젝트의 선택지 (체인 가이드)

로고·브랜드 색은 어느 안에서도 쓰지 않는다. 체인 이름은 사실을 말하기 위해 글자로만 쓴다. 이니셜 원형 아이콘(모노그램)도 권하지 않는다 — 브랜드 색과 합치면 로고 흉내가 되고, 무채색이면 정보가 없다.

#### 체인 A — 요약 목록 + 상태별 개수 · 추천
```
Coffee chains / チェーン店ガイド
Semi-auto {n} · Full-auto {n} · Drip only {n}   ← 앵커 링크 또는 F2 세그먼트 재사용
─────────────────────────────────────
{Chain name EN}                    [● Semi-auto]
{チェーン名 JA} · {n} stores nearby
{one-line chain note from the sheet}
─────────────────────────────────────
{Chain name EN}                    [◌ Drip only]
...
```
- 행 = 체인 이름(UI 언어) → 다른 언어 이름 + 출시 지역 매장 수 → 상태 배지 → 한 줄 메모. 정렬은 PRD대로 매장 수 → 이름.
- 카페 목록 행(톤 B)과 같은 부품이라 새로 만들 것이 거의 없다.
- 체인 상세 페이지는 GOV.UK summary list 모양: 키(Espresso / Other methods / Known for / Source) – 값, 출처는 값 아래 작은 글씨로 "Cafe website · checked {date}".

#### 체인 B — 비교표
| Chain | Espresso | Hand drip | Batch brew | Stores nearby |
행 = 체인, 열 4개. 첫 열 고정, 가로 스크롤 상자(Roselli 방식).
- 좋음: 여행자에게 "에스프레소 머신 있는 체인" 질문에 가장 빠르다. X 공유용 스크린샷에 좋다.
- 나쁨: 375 px에서 4열은 빡빡하다. 칸마다 "✓/–"는 출처를 담기 어렵다(출처는 상세 페이지로). 표 셀의 상태는 배지 대신 짧은 글자 + 아이콘이어야 한다.

#### 체인 C — 상태별로 묶은 목록
세 섹션: "Semi-automatic machine" / "Fully automatic machine" / "No espresso machine". 각 섹션 안은 매장 수 순.
- 좋음: 사이트 주축과 가장 일치. 표 없이도 비교가 된다.
- 나쁨: PRD F9 정렬(매장 수 순 한 목록)과 다르다. 체인의 상태가 바뀌면 위치가 옮겨진다.

**추천: 체인 A.** PRD 정렬을 지키면서, 맨 위 상태별 개수 줄로 C의 장점(상태로 훑기)을 일부 얻는다. B의 표는 나중에 About이나 공유용 글에서 따로 쓸 수 있다.

---

## 4. 영어·일본어 UI

### 패턴 비교

| 방식 | 레퍼런스(링크) | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 반대 언어 하나만 링크("日本語" / "English"), 오른쪽 위 | [W3C: Using select to link to localized content](https://www.w3.org/International/questions/qa-navigation-select), 우리 현재 `Base.astro` | 언어가 둘뿐이면 링크가 드롭다운보다 낫다(W3C). 자리를 적게 쓴다 | 지금 언어가 무엇인지는 안 보인다(대신 페이지 글자가 말해 준다) | 링크에 `lang`·`hreflang`(이미 있음). 깃발 쓰지 않음 |
| B. 두 언어 나란히 "EN \| 日本語", 현재 것 표시 | [Fuglen Tokyo](https://fuglencoffee.jp/)(드롭다운 안에 두 언어 표기) | 상태가 보인다 | 헤더 폭을 더 쓴다. 사이트 이름이 길면(현재 임시 이름) 줄바꿈 | 현재 언어는 `aria-current="true"` |
| C. 지구 아이콘 + 메뉴 | W3C(지구 아이콘이 늘고 있다고 언급) | 언어가 늘어날 때 확장 | 두 언어에는 과하다. 탭이 하나 더 | 메뉴 버튼·포커스 관리 필요 |

### 레퍼런스 상세

#### W3C — Using select to link to localized content
- <https://www.w3.org/International/questions/qa-navigation-select> · 확인일 2026-12-04 · 직접 확인
- 언어 이름은 그 언어로 쓴다("français"). 위치는 페이지 위쪽, 왼→오른 글에서는 오른쪽 위. 버전이 몇 개뿐이면 드롭다운보다 직접 링크.
- 깃발 금지는 이 글 본문에는 없고, W3C 발표 슬라이드와 2차 자료(검색 요약 기준)에 있다. 깃발은 나라를 뜻하므로 쓰지 않는다는 것이 일반적인 결론.
- 우리 현재 구현(오른쪽 위, 반대 언어를 그 언어로, `lang`·`hreflang`)은 이미 맞다. **바꿀 필요가 거의 없다.**

#### W3C — Requirements for Japanese Text Layout (jlreq)
- <https://www.w3.org/TR/jlreq/> · 확인일 2026-12-04 · 해당 절을 직접 확인
- 행간(줄 사이 빈 공간)은 보통 글자 크기의 50–100%. 한 줄이 35자를 넘으면 100% 가까이. 가로쓰기 한 줄은 최대 40자 정도가 좋다.
- CSS `line-height`로 바꾸면 1.5–2.0. 지금 `--leading-ja: 1.7`은 범위 안이다. 본문 폭 `.page` 44rem(16 px에서 약 44자)은 상한을 조금 넘는다 → 일본어 긴 글(About, 체인 메모)은 `max-width: 40em` 정도를 검토.

#### MDN — `word-break: auto-phrase`, `text-spacing-trim`
- <https://developer.mozilla.org/en-US/docs/Web/CSS/word-break>, <https://developer.mozilla.org/en-US/docs/Web/CSS/text-spacing-trim> · 확인일 2026-12-04 · 직접 확인
- `auto-phrase`: 언어 분석으로 구절 중간에서 줄이 꺾이지 않게 한다. 실험적. `text-spacing-trim`: 일본어 문장부호 간격 조절, 실험적·Baseline 아님.
- 둘 다 **지원하지 않는 브라우저에서는 그냥 무시되므로** 일본어 제목·카페 이름에 점진적 개선으로 붙일 수 있다. 의존하지 않는다.

### 이 프로젝트의 선택지 (언어 UI)

#### 언어 A — 지금 방식 유지 + 다듬기 · 추천
- 오른쪽 위 반대 언어 링크 하나("日本語" / "English"). 앞에 작은 지구 아이콘(장식, `aria-hidden`)만 더해 "언어 전환"임을 알아보게 한다. 깃발 없음.
- 사이트 이름이 길어지면 이름이 줄바꿈하고 전환 버튼은 줄바꿈하지 않는다(지금 `white-space: nowrap` 유지).

#### 언어 B — "EN | 日本語" 나란히
- 현재 언어가 보인다. 대신 헤더 폭을 더 쓰고, 이미 같은 정보를 페이지 글자가 준다.

**추천: 언어 A.** W3C 권고와 이미 맞고, 두 언어뿐이라 상태 표시의 이득이 작다.

#### 라벨 길이와 글꼴 규칙 (두 안 공통)
- **영어 기준으로 폭을 잡는다.** 지금 배지만 봐도 영어 "Fully automatic espresso" vs 일본어 "全自動"로 길이가 몇 배 차이 난다. 고정 폭을 두지 말고, 칩·배지는 줄바꿈을 허용하고, 세그먼트만 짧은 라벨(위 표)을 따로 둔다.
- 짧은 표시용 라벨과 전체 이름을 분리한다: 카드·세그먼트 = 짧게, 상세 페이지·`title`·낭독용 = 전체 이름(PRD §5). 지금 `STATUS_SHORT`가 이미 이 구조다. 영어 짧은 라벨을 더 줄일지(예: "Semi-auto espresso")는 톤 결정과 함께 본다.
- 대문자 변환·자간은 `:lang(en)`에만. 일본어에는 대문자가 없고 자간을 넓히면 성기게 보인다.
- 행간: 영어 본문 1.5–1.6, 일본어 본문 1.7(유지), 제목은 둘 다 1.3–1.4.
- 한 화면 안의 다른 언어 이름(카페 이름 아래 원어 이름)에는 그 언어의 `lang`을 붙여 글꼴과 낭독이 맞게 한다.
- 일본어 글꼴: 톤 B·C라면 지금 시스템 스택 유지. Windows 실기기에서 游ゴシック 굵기를 한 번 확인한다. 톤 A라면 제목용 명조만 서브셋 자체 호스팅(외부 요청 없이).

---

## 이 프로젝트에 적용

### 추천 묶음
- **톤 B "로스터 라벨"** + **필터 B(세그먼트 + More methods 칩)** + **체인 A(요약 목록 + 상태별 개수)** + **언어 A(지금 방식 다듬기)**.
- 이유: 네 가지 모두 지금 원칙(웹 글꼴 없음, 강조색 하나, 상태가 가장 강함, 44 px 탭, AA 대비)을 바꾸지 않는다. 카페 목록 행·체인 목록 행·필터 칩이 같은 부품을 공유해 만들 것이 적다. 정적 사이트에서 서버 없이 된다.

### 기존 토큰·컴포넌트로 되는 것
- 상태 배지 3종과 상태 색 토큰 전부(값 유지), 아이콘 3개, `--tap`, `--radius-pill`, 포커스 링, `.button`.
- 언어 전환 링크(`Base.astro`)는 구조 그대로.
- 결과 수·전체 해제 문구는 `src/i18n/strings.ts`에 키만 추가.

### 새로 필요한 것
- **토큰 값 변경**(톤 B): `--bg`, `--surface`, `--text`, `--text-muted`, `--accent`(쪽빛), 새 `--rule`. 다크 값과 대비 표 다시 계산.
- **글자 토큰**: `--text-2xl`(28–32 px), 라벨 크기(12–13 px — 원칙 3의 "16 px 이상"은 본문 기준이므로 라벨 예외를 문서에 명시해야 한다), 숫자 `tabular-nums`.
- **컴포넌트**: 목록 행(카페·체인 공용, 왼쪽 상태 막대), 세그먼트 컨트롤(라디오 3개), 필터 칩(체크박스), 적용된 필터 칩 + Clear, 결과 수(`role="status"`), 헤더 상태 범례 띠, 큰 아이콘 3종(빈 상태·404용).
- **문서**: design-system.md에 "시각 방향" 절(톤 B 요약, 하지 않을 것: 사진·로고·그라데이션·그림자 카드·깃발).

### 계획서 Done when 문장 후보
- When the list page loads on a 375 px phone, the espresso badge on each row should be the most saturated colour on screen, and the accent colour should not be the browser-default link blue.
- When someone picks "Hand-made / 手動" in the Espresso control, the list and the "{n} cafes / {n}件" count should update without a page load, the count should be announced by screen readers, and the URL should change so that reloading it shows the same filter.
- When any filter is on, a "Clear filters / 条件をクリア" control should appear and return the page to the unfiltered list and URL in one tap; each active method filter should also be removable on its own, even while "More methods" is closed.
- When someone opens the chain guide on a phone, every chain should appear as one row with its name in both languages, its espresso badge and its store count, with no chain logos or brand colours anywhere on the page.

## 못 읽은 것 (2026-12-04)
- Material 3 chips / segmented buttons 가이드: JS 렌더링이라 본문 없음.
- European Coffee Trip 도쿄(403), SANKOU!(403), Land-book(403), Retty 목록(404), MUUUUU.ORG의 Top Paddock·Caffè Mokarico 항목(500).
- Godly: `recent.design`으로 리다이렉트되어 따라가지 않았다.
- 81-web.com: 필터 메뉴만 보이고 사이트 목록·글꼴 분류는 읽지 못했다.
- Mobbin: 화면 제목 목록만, 이미지·전체 목록은 로그인. Page Flows: 흐름 목록만, 녹화는 유료. Baymard의 Airbnb 예시: 제목만.
- 모든 커피 사이트: 글자만 읽었고 **글꼴·색·레이아웃 이미지는 보지 못했다.** 톤 판단은 구조·언어 처리·사진 비중과 갤러리 태그까지만 근거가 있다.

## 열린 질문 (창업자)
1. **톤:** A(깃사텐 메뉴판), B(로스터 라벨), C(역 안내판) 중 어느 쪽인가? 세 안을 카드 한 장짜리 미리보기로 만들어 휴대폰에서 비교한 뒤 고를지?
2. **웹 글꼴:** "웹 글꼴 안 씀" 원칙을 유지할지, 워드마크·h1에 한해 라틴 세리프 하나(또는 일본어 명조 서브셋)를 허용할지?
3. **사이트 이름·로고:** 지금은 임시 이름이다. 워드마크(SVG)는 이름이 정해진 뒤에 만들지, 임시 이름으로 먼저 만들지?
4. **강조색:** 기본 파랑을 쪽빛(톤 B), 붉은 갈색(톤 A), 무채색(톤 C) 중 무엇으로 바꿀지?
5. **필터 라벨:** 세그먼트의 "Hand-made / 手動"이 반자동·레버를 뜻하는 말로 통하는가? M0 인터뷰에서 커피 하는 사람에게 확인할지?
6. **필터 URL:** 에스프레소 그룹 키(`e=any|semi` 등)와 여러 방식의 구분 방식(`f=siphon,hand_drip`)을 PRD에 적을지?
7. **체인 가이드:** 목록 위 "상태별 개수" 줄이 앵커 링크면 충분한지, F2 세그먼트를 재사용해 거를 수 있어야 하는지? 공유용 비교표(체인 B)를 나중에 따로 만들지?
8. **라벨 글자 크기:** 섹션 라벨 12–13 px를 원칙 3(글자 16 px 이상)의 예외로 둘지?
