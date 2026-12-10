# Design system

- 상태: 04-ui로 개정 (v0 시안의 모습, 2026-12 창업자 선택) · 처음 작성: 2026-11-27 · 계획: [02-design.md](../plans/02-design.md), [04-ui.md](../plans/04-ui.md)
- 원본: `src/styles/tokens.css` (색 값이 있는 유일한 파일), `src/styles/fonts.css`, `src/styles/base.css`, `src/components/`

## 원칙

1. 에스프레소 상태가 페이지에서 가장 눈에 띈다. 반자동은 채운 초록, 전자동·없음은 옅은 색.
2. 종이와 잉크: 따뜻한 미색 배경, 강조색 하나(벽돌색), 선으로 나눈 목록, 장식 없음.
3. 휴대폰 먼저: 첫 화면에 카페 두 줄 이상, 탭 영역 44 × 44 px 이상, 글자 14 px 이상.
4. 영어·일본어 모두 잘 읽힌다. `:lang(ja)`는 일본어 글꼴과 행간 1.7.
5. WCAG AA 대비. 색만으로 구분하지 않는다(상태마다 글자·아이콘도 다르다).

## 색 토큰

라이트 값은 `:root`, 다크 값은 `:root[data-theme='dark']`에서 다시 정의한다. 기본은 라이트이고(브라우저 설정과 상관없이), 헤더의 버튼으로 다크를 고르면 이 브라우저에 저장된다(창업자 결정 2026-12-11).

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | Page background (paper) | `#ffffff` | `#1f1f1f` |
| `--surface` | Status block, popups, pin ring | `#f5f6f7` | `#2a2b2d` |
| `--text` | Body text (ink) | `#1f2124` | `#e8eaed` |
| `--text-muted` | Secondary text | `#5f6368` | `#a8abb0` |
| `--border` | Row rules and outlines (decorative) | `#dadce0` | `#3c3d3f` |
| `--map-bg` | Map area before tiles load | `#e8eaed` | `#2a2b2d` |
| `--accent` | Links, focus, Directions, selected states (espresso green) | `#286149` | `#81c995` |
| `--accent-text` | Text on accent | `#ffffff` | `#1f1f1f` |
| `--status-machine-bg` | "Espresso machine" pill fill (plan 08) | `#286149` | `#28543c` |
| `--status-machine-text` | "Espresso machine" pill text | `#ffffff` | `#e4f3e7` |
| `--status-none-bg` | No-machine pill fill, sample notice | `#e8eaed` | `#45474a` |
| `--status-none-text` | No-machine pill text, sample notice | `#3c4043` | `#e8eaed` |
| `--pin-machine` | "Espresso machine" map pin | `#286149` | `#2f7a59` |
| `--pin-none` | No-machine map pin | `#5f6368` | `#686c71` |
| `--danger` | Deleting the account (text and border) | `#b3261e` | `#f2b8b5` |
| `--pin-text` | Icon on a pin | `#ffffff` | `#ffffff` |
| `--gsi-bg` | "Sign in with Google" button fill (Google's Light / Dark style) | `#ffffff` | `#131314` |
| `--gsi-border` | Google button border | `#747775` | `#8e918f` |
| `--gsi-text` | Google button label | `#1f1f1f` | `#e3e3e3` |

다크 모드의 강조색 버튼은 흰 글자가 2.69:1로 모자라서, `--accent-text`를 어두운 색으로 바꿨다.

## 대비 결과

WCAG 2.x 상대 휘도로 계산했다(`tokens.css`의 값에서 직접). 글자는 4.5:1, 핀 같은 글자가 아닌 요소는 3:1이 기준이다. `--border`는 장식용이라 넣지 않았다(행은 내용과 간격으로도 구분된다). 지도 타일(OSM)은 다크 모드에서도 밝은 색 그대로라서, 핀은 OSM 땅 색 `#f2efe9` 위에서 쟀다.

| Pair | Use | Needed | Light | Dark |
|---|---|---|---|---|
| `--text` on `--bg` | Body text on page | 4.5:1 | 16.14:1 | 13.68:1 |
| `--text` on `--surface` | Body text on the status block | 4.5:1 | 14.91:1 | 11.76:1 |
| `--text-muted` on `--bg` | Secondary text on page | 4.5:1 | 6.05:1 | 7.16:1 |
| `--text-muted` on `--surface` | Secondary text on the status block | 4.5:1 | 5.59:1 | 6.15:1 |
| `--accent` on `--bg` | Links on page | 4.5:1 | 7.25:1 | 8.42:1 |
| `--accent-text` on `--accent` | Directions button, filter count | 4.5:1 | 7.25:1 | 8.42:1 |
| `--danger` on `--bg` | Delete my account | 4.5:1 | 6.54:1 | 9.65:1 |
| `--bg` on `--text` | Selected segment in the filter (inverted) | 4.5:1 | 16.14:1 | 13.68:1 |
| `--status-machine-text` on `--status-machine-bg` | "Espresso machine" pill, chosen method chip | 4.5:1 | 7.25:1 | 7.54:1 |
| `--status-none-text` on `--status-none-bg` | No-machine pill, sample notice | 4.5:1 | 8.68:1 | 7.73:1 |
| `--pin-text` on `--pin-machine` | "Espresso machine" pin icon | 3:1 | 7.25:1 | 5.19:1 |
| `--pin-text` on `--pin-none` | No-machine pin icon | 3:1 | 6.05:1 | 5.29:1 |
| `--gsi-text` on `--gsi-bg` | Google sign-in button label | 4.5:1 | 16.48:1 | 14.47:1 |
| `--pin-machine` on OSM land | "Espresso machine" pin on the map | 3:1 | 6.32:1 | 4.52:1 |
| `--pin-none` on OSM land | No-machine pin on the map | 3:1 | 5.27:1 | 4.61:1 |

## 글자

| 토큰 | 값 |
|---|---|
| `--font-sans` | `"DM Sans Variable"`, 그다음 시스템 글꼴. 라틴 글자만, 직접 호스팅(`fonts.css`, `@fontsource-variable/dm-sans`) |
| `--font-ja` | `"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Noto Sans JP", Meiryo, sans-serif` (시스템 글꼴, 웹 글꼴 없음) |
| `--font-serif` | Georgia. 제목의 한 단어("real")와 소개 한 줄에만 |
| `--font-mono` | 작은 머리글(eyebrow)에만 |
| `--text-sm` / `-md` / `-lg` / `-xl` / `-2xl` / `-3xl` | 14 / 16 / 20 / 24 / 32 / 44 px. 14 px 밑은 쓰지 않는다(지도 출처 표기 12 px만 예외, Leaflet 기본) |
| `--leading` / `--leading-ja` | 1.55 / 1.7 |

## 간격과 모양

`--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-8` 32 px · `--radius` 4 px · `--radius-pill` 999 px · `--tap` 44 px · `--header-h` 60 px

## 컴포넌트

| 컴포넌트 | 파일 | 요점 |
|---|---|---|
| 에스프레소 상태 pill | `EspressoBadge.astro` | 4 px 모서리. 반자동 = 채운 초록(가장 강함), 전자동 = 옅은 황토, 없음 = 옅은 회색. 아이콘은 `aria-hidden`, 화면 낭독기는 글자만 읽는다 |
| 방식 칩 | `MethodList.astro` | 핸드드립·사이폰 등. 선 테두리의 작은 칩 |
| 카페 행 | `CafeCard.astro` | 선으로 나눈 행, 행 전체가 링크 하나. 상태 pill과 역이 한 줄. 다른 방식 칩·체인 메모는 600 px 이상에서만(휴대폰 첫 화면에 두 줄을 넣으려고). 마우스·포커스 또는 지도에서 고르면 옅은 강조 배경 + 왼쪽 강조 막대 |
| 헤더 | `Base.astro` | `cf.` 마크 + 사이트 이름 + EN/JA 전환(44 px) |
| 샘플 안내 | `Base.astro` | 조용한 띠. 데이터가 샘플인 동안만 |
| 목록 페이지 | `[lang]/index.astro`, `client/list.ts` | 소개(넓은 화면에서만 전체) → 지도 → 고정 조작줄(Near me / By station, Filter, 개수) → 목록. 1100 px 이상은 왼쪽 목록, 오른쪽 고정 지도 |
| 필터 | `[lang]/index.astro` `<dialog>` | 에스프레소(전체 / 머신 있음 / 반자동만) + 방식 칩. 버튼에 결과 개수 미리 보기 |
| 상세 레이아웃 | `cafe/[id].astro` | ← 목록 → 이름(두 언어) → 상태 블록(큰 상태, pill, 출처·확인 날짜) → 길찾기(주 버튼)·웹사이트 → 淹れ方 → 체인 메모 → 역·주소 |
| 404 | `404.astro` | 두 언어, 같은 토큰 |
| 지도 | `styles/map.css`, `lib/map.ts`, `client/map.ts` | 휴대폰은 목록 위 28vh(170–280 px), 1100 px 이상은 오른쪽 열을 채운다. Leaflet + OSM 타일, 출처 항상 표시([ADR-0007](../adr/0007-map-leaflet-osm.md)) |
| 지도 마커 | `lib/map.ts` `markerHtml` | 44 px 원, `--pin-*` 채움 + 흰 아이콘(04-ui에서 바꿈: 옅은 pill 색은 타일 위에서 안 보인다). 둘 다 있으면 반자동. 목록 행에 마우스를 올리면 커지고 강조 테두리 |
| 지도 팝업 | `lib/map.ts` `popupHtml` | 이름, 상태 pill, "Details/詳しく見る" 링크(44 px). 글자는 이스케이프 |

## 아이콘

직접 그린 SVG 세 개, `currentColor`로 pill 글자색(핀에서는 `--pin-text`)을 따른다.

| 상태 | 아이콘 |
|---|---|
| 반자동 | 포터필터(원 + 손잡이) |
| 전자동 | 버튼(둥근 사각형 + 점) |
| 없음 | 드리퍼(깔때기 + 방울) |

## 규칙

- 컴포넌트와 페이지 CSS에는 색 값을 직접 쓰지 않는다. `var(--…)`만 쓴다(테스트로 확인). `color-mix(in srgb, var(--…) …)`는 괜찮다.
- 새 색이 필요하면 `tokens.css`에 라이트·다크 두 값을 넣고, 이 문서의 표와 대비 결과를 갱신한다.
