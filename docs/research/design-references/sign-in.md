# 디자인 레퍼런스: Google 전용 로그인 화면

Status: 조사 완료 · 확인일: 2026-12-10

관련: [05-accounts](../../plans/05-accounts.md) · [design-system](../../architecture/design-system.md) · 현재 코드 `src/pages/[lang]/account.astro`(로그아웃 상태), `src/client/account.ts`, `src/client/save-button.ts`, `src/pages/[lang]/about.astro`, `src/i18n/strings.ts`(`signInWhy`, `signInGoogle`)

## 결정할 질문

둘러보기는 계정 없이 되고 로그인은 "마이리스트 저장"과 "카페·정정 보내기" 두 가지만 여는 사이트에서, Google 하나뿐인 로그인 화면을 375 px 휴대폰에서 어떤 배치·문구·버튼으로 보여 주나? (EN/JA, 다크·라이트)

## 지금 상태 (코드에서 확인)

- 로그아웃 상태: 제목이 "Account"(`navAccount`), 문단 하나(`signInWhy`), 주황 `button-primary` "Sign in with Google". Google 로고가 없고 왼쪽 정렬, 아래는 비어 있다.
- Google 브랜드 가이드는 Google 버튼을 Google이 정한 흰색·검은색·회색 중 하나로 칠하고 G 로고를 넣으라고 한다. 지금 버튼은 **사이트 강조색이라 가이드와 맞지 않는다.**
- 이미 좋은 것: 저장 버튼, 마이리스트, 제출 페이지의 로그인 링크가 `account/?next=<원래 경로>`를 붙인다(`save-button.ts`, `my-list.ts`, `submit.ts`). 맥락 있는 프롬프트(아래 C)의 뼈대는 있다.
- 테마는 브라우저 설정을 따른다(`prefers-color-scheme`, 토글 없음. design-system.md). 그래서 두 테마 모두 맞아야 한다.
- About 페이지의 "If you sign in / ログインする場合" 절에 저장 항목 표가 있다. 다만 `h2`에 `id`가 없어 바로 링크할 수 없다.

## 패턴 비교

| 방식 | 레퍼런스(링크) | 장점 | 단점 | 접근성 메모 |
|---|---|---|---|---|
| A. 전용 로그인 페이지: 가운데 한 열, 제목, 제공자 버튼 세로 쌓기, 설명 없음 | [Vercel](https://vercel.com/login), [note](https://note.com/login), [Readwise](https://readwise.io/accounts/login/), [Untappd](https://untappd.com/login), [Are.na](https://www.are.na/log_in) | 깔끔하고 익숙하다. 버튼 하나만 남으면 할 일이 분명하다 | "왜 로그인하나"가 없다. 이 서비스들은 로그인이 곧 제품이라 설명이 필요 없지만, 우리는 선택 기능이다 | 한 열이라 읽는 순서와 탭 순서가 같다 |
| B. 혜택을 먼저 보여 주는 화면: 기능 2~3개를 짧게 나열한 뒤 버튼 | [Beli](https://beliapp.com/)(Track·Share·Discover 3항목), [YouTube "Why sign in"](https://support.google.com/youtube/answer/9879569?hl=en), [Google Maps 저장 도움말](https://support.google.com/maps/answer/3184808?hl=en) | 사이트가 "로그인 안 해도 된다"는 점과 "하면 무엇이 되나"를 함께 말할 수 있다. NN/g의 혜택 먼저 원칙과 맞다 | 항목이 늘면 마케팅 페이지처럼 보인다 | 목록은 `<ul>`으로. 아이콘은 장식(`aria-hidden`) |
| C. 행동하는 순간의 맥락 프롬프트: 저장(하트·Save)을 누르면 로그인 요청, 끝나면 원래 자리로 | [Google Maps](https://support.google.com/maps/answer/3184808?hl=en), [Airbnb 위시리스트](https://www.airbnb.com/help/article/338), [YouTube 닫을 수 있는 로그인 알림](https://support.google.com/youtube/answer/9879569?hl=en), [NN/g Login Walls](https://www.nngroup.com/articles/login-walls/) | 혜택이 그 순간 가장 분명하다(상호성). 우리는 `?next=`가 이미 있다 | 프롬프트만으로는 로그인 화면 자체의 모양 문제가 풀리지 않는다 | 링크로 페이지를 바꾸면 포커스 관리 부담이 없다 |
| D. 그 자리에서 모달·시트로 로그인 | [食べログ 포인트 모달](https://tabelog.com/login/)(가입·로그인 버튼 + "안 하기" 버튼) | 페이지 이동이 없다 | 포커스 가두기·Esc·닫기·뒤로 가기 처리 부담. OAuth 리디렉트라 어차피 페이지를 떠난다 | 모달 접근성 비용이 크다 |

요약: 우리에게 맞는 것은 **C로 들어와서 A의 배치에 B의 내용을 담은 페이지**다. D는 OAuth가 어차피 페이지를 떠나기 때문에 얻는 게 적다.

## 레퍼런스 상세

### Google "Sign in with Google" 브랜드 가이드
- 링크: <https://developers.google.com/identity/branding-guidelines> · 확인일 2026-12-10 · 본문 직접 확인
- 테마 세 가지(채움 / 1 px 안쪽 테두리 / 글자): **Light** `#FFFFFF` / `#747775` / `#1F1F1F`, **Dark** `#131314` / `#8E918F` / `#E3E3E3`, **Neutral** `#F2F2F2` / 없음 / `#1F1F1F`.
- 모양은 사각형이나 pill. 글꼴은 Google Sans Medium 14/20. 웹 여백은 로고 왼쪽 12 px, 로고와 글자 사이 10 px, 글자 오른쪽 12 px.
- 허용 문구는 "Sign in with Google", "Sign up with Google", "Continue with Google"이고, 현지화는 "permitted and encouraged". 금지는 G 로고 색 바꾸기·단색 G·직접 그린 G, 세 배경 밖에 놓기, "Google" 한 단어만 쓰기. 버튼은 비율을 지키면 키울 수 있다. **최소 크기는 이 문서에 없다.**
- 다른 제공자보다 덜 눈에 띄면 안 된다는 규칙도 있다. 우리는 Google만 있어 해당되지 않는다.

### Google Identity Services 버튼 설정 (참고)
- 링크: <https://developers.google.com/identity/gsi/web/reference/js-reference> · 확인일 2026-12-10 · 본문 직접 확인
- 공식 렌더 버튼의 테마는 `outline`, `filled_blue`, `filled_black`, `outline_dark`. 모양은 `rectangular`와 `pill`이고, 폭은 **최대 400 px**이다. 크기별 픽셀 높이는 문서에 없다.
- 우리는 Supabase OAuth 리디렉트를 쓰므로 GIS iframe을 쓰지 않는다. 그래서 위 가이드대로 HTML 버튼을 직접 만든다.

### NN/g, "Login Walls Stop Users in Their Tracks" (Raluca Budiu, 2014-03-02)
- 링크: <https://www.nngroup.com/articles/login-walls/> · 확인일 2026-12-10 · 본문 요약을 읽음
- 먼저 보여 주고 나중에 요청하라는 글이다. "use the reciprocity principle", 사용자에게 보이는 혜택을 먼저 따져라("weigh in what the perceived benefits are").
- 우리 구조(둘러보기 무료, 저장·보내기만 로그인)는 이미 이 권고대로다. 로그인 화면은 그 혜택을 짧게 다시 말하면 된다.

### Google Maps: 저장하려면 로그인
- 링크: <https://support.google.com/maps/answer/3184808?hl=en> · 확인일 2026-12-10 · 도움말 본문 직접 확인
- 저장은 로그인한 계정에 묶인다. 혜택은 "어느 기기에서나 찾기"로 한 줄이고, 목록은 본인만 본다는 점을 같이 말한다.
- 가져올 것: 혜택 문구를 "어느 기기에서나"와 "나만 보임"으로 짧게. 이 사이트에도 그대로 맞는 말이다(About 표의 "To show My list on any device").

### YouTube: 왜 로그인하나
- 링크: <https://support.google.com/youtube/answer/9879569?hl=en> · 확인일 2026-12-10 · 도움말 본문 직접 확인
- 로그인하지 않고 쓰는 동안 닫을 수 있는 로그인 알림을 시험하고 있다. 혜택은 구독, 재생목록, 댓글, 개인정보 설정 같은 기능 단위 목록으로 설명한다.
- 가져올 것: 혜택은 **기능 이름 하나 + 짧은 설명** 형식으로. 알림은 언제든 닫을 수 있게. 실제 팝업 문구는 확인하지 못했다(검색 결과에 없음).

### Airbnb 위시리스트
- 링크: <https://www.airbnb.com/help/article/338>, <https://www.airbnb.com/help/article/1236> · 확인일 2026-12-10 · 338은 본문 직접, 1236은 검색 요약 기준
- 목록의 하트를 눌러 저장한다. 위시리스트는 계정에 묶이고, 로그아웃 상태로 위시리스트를 열면 로그인하라는 안내가 나온다(검색 요약 기준). 338 본문에는 "로그인 필요"라는 말이 없다.
- 가져올 것: 저장 아이콘을 로그아웃 상태에서도 그대로 보이게 둔다. 누르면 로그인으로 보낸다. 우리 "Sign in to save" 링크와 같은 결이다.

### Beli
- 링크: <https://beliapp.com/> · 확인일 2026-12-10 · 랜딩 본문 직접 확인(앱 안 로그인 화면은 보지 못함)
- 헤드라인 하나 아래에 Track / Share / Discover 세 항목을 둔다. 각 항목은 굵은 한 단어와 한 줄 설명이다.
- 가져올 것: 혜택 목록 형식(굵은 동사 + 한 줄). 우리는 두 항목이면 된다.

### Vercel, note, Readwise, Untappd, Are.na (전용 로그인 페이지)
- 링크: [Vercel](https://vercel.com/login), [note](https://note.com/login), [Readwise](https://readwise.io/accounts/login/), [Untappd](https://untappd.com/login), [Are.na](https://www.are.na/log_in) · 확인일 2026-12-10 · 렌더되지 않은 HTML 텍스트만 읽음(시각 배치는 요소 순서로 추정)
- Vercel: 가운데 제목 "Log in to Vercel" 아래 "Continue with …" 버튼 7개를 쌓고, 각 버튼에 제공자 로고를 넣는다. 약관·개인정보 링크는 작게 두고, 설명 문단은 없다.
- note: 제목 "ログイン" 아래 Google(G 로고)·X·Apple을 쌓고, 그 아래 이메일 양식이 온다. 설명은 없다.
- Readwise·Untappd·Are.na: 로고 → 제목 → 버튼·양식 → "계정이 없나요?" 링크 순서다. Google 버튼은 없다. 개인정보 문장은 Readwise 가입 패널에만 있다.
- 공통점: 한 열을 가운데에 두고 제목을 짧게 쓴다(동사 "Log in / ログイン"). 로그인 페이지 제목이 "Account"인 곳은 없었다. 가져올 것은 이 배치와 짧은 제목이다. "왜"가 없는 점은 가져오지 않는다.

### 食べログ (모달)
- 링크: <https://tabelog.com/login/> · 확인일 2026-12-10 · 텍스트 직접 확인. 전용 로그인 화면이 아니라 포인트 적립 모달이 잡혔다.
- 무엇을 잃는지 한 줄로 말하고, "적립하기(무료 가입/로그인)"와 "적립 안 하기" 두 버튼을 나란히 둔다.
- 가져올 것: **로그인하지 않을 출구를 버튼 수준으로 분명히** 둔다. 되묻는 압박 문구(「本当に…よろしいですか？」)는 가져오지 않는다.

### 못 읽은 것
- Linear, Raycast(404), Letterboxd(403), Figma, Notion, Retty, Mapstr 웹(`web.mapstr.com`)은 JS 렌더라 빈 페이지였거나 접근이 막혔다. Apple HIG "Managing accounts"도 본문을 받지 못했다. Mobbin 같은 갤러리는 로그인이 필요해 시도하지 않았다. 이 문서의 판단에는 이 서비스들의 직접 근거가 없다.

## 이 프로젝트에 적용

### 추천: 가운데 한 열 "로그인" 페이지(A) + 혜택 두 줄(B) + Google 공식 테마 버튼 + 개인정보 한 줄. `?next=`로 들어왔으면 맥락 한 줄(C)을 더한다.

이유
- 문제는 "빈 페이지에 주황 버튼"이다. 한 열 카드로 모으고 혜택을 두 줄로 나누면, 새 기능 없이 같은 정보가 정돈되어 보인다.
- 혜택이 정확히 두 개(저장, 보내기)라 목록이 짧고 정직하다. Beli·YouTube 형식과 같다.
- 버튼을 Google 공식 테마로 바꾸면 가이드를 지키게 되고, 사람들이 "Google 로그인"을 한눈에 알아본다. 주황 강조색은 링크와 선택 상태에 남겨 둔다(디자인 원칙: 강조색 하나).

### 375 px 배치 (위에서 아래로)

1. 제목 `h1`: **"Sign in / ログイン"**(`signInTitle`, 이미 있음). 로그아웃 상태의 `<title>`도 같게 한다. 로그인 뒤에는 "Account / アカウント".
2. 맥락 한 줄(`?next=`가 있을 때만, `--text-muted`): "Sign in to save this cafe and come back here." / 「ログインすると、このカフェを保存してこのページに戻ります。」 제출 페이지에서 왔으면 보내기 문구로 바꾼다.
3. 리드 한 줄: "Browsing needs no account." / 「閲覧にアカウントは不要です。」
4. 혜택 `<ul>` 두 항목. 굵은 기능명 한 줄과 `--text-muted` 설명 한 줄로 쓴다.
   - **Save cafes to My list.** Only you see it, on any device. / **マイリストに保存** 自分だけに見え、どの端末でも開けます。
   - **Send a new cafe or a correction.** The founder checks each one. / **カフェの登録・訂正を送る** 運営者が一件ずつ確認します。
5. Google 버튼. 열 폭을 꽉 채우고(375 px에서 343 px), `max-width: 400px`(GIS 최대 폭).
6. 개인정보 한 줄(`--text-sm`, `--text-muted`): "We keep only your email and what you save or send. [About and privacy]" / 「保存するのはメールアドレスと、保存・送信した内容だけです。[このサイトとプライバシー]」. 링크는 About의 "If you sign in" 절로 보낸다.
7. 출구 링크: "Keep browsing without signing in" / 「ログインせずに見る」. `next`가 있으면 그 경로로, 없으면 목록으로 보낸다.

- 컨테이너는 `--surface` 카드, `--border` 1 px, `--radius`, 패딩 `--space-6`, 항목 사이 `--space-4`, 버튼 위아래 `--space-6`. 휴대폰에서는 위쪽에 붙여 둔다(세로 가운데 정렬은 키보드·낭독기 위치가 흔들리고 작은 화면에서 이득이 없다). 640 px 이상에서는 카드 `max-width: 400px`로 가로 가운데에 둔다.
- 로고, 일러스트, 사진은 새로 넣지 않는다. 혜택 아이콘도 꼭 필요하지 않다(굵은 글씨로 충분하다).

### Google 버튼 사양 (가이드 기준)

| | 다크 테마(사이트 다크) | 라이트 테마(사이트 라이트) |
|---|---|---|
| Google 테마 | Dark | Light |
| 채움 / 테두리(1 px 안쪽) / 글자 | `#131314` / `#8E918F` / `#E3E3E3` | `#FFFFFF` / `#747775` / `#1F1F1F` |
| 놓이는 배경 | `--surface` `#2a2c27` | `--surface` `#fdfcf8` |

- `<button type="button">` 안에 공식 다운로드 묶음의 **표준 컬러 G SVG**(크기·색 그대로, `alt=""`)와 텍스트 "Sign in with Google / Googleでログイン"(현지화 허용)을 넣는다.
- 높이 44 px(`--tap`). 가이드는 비율을 지키며 키우는 것을 허용한다. 여백은 12 / 10 / 12 px. 모양은 pill(사이트 `.button`과 같은 결, 가이드 허용)로 하고, 로고는 왼쪽, 글자는 가운데에 둔다.
- 대비(근사 계산, 구현 때 다시 잰다): 글자는 두 테마 모두 15:1 안팎이다. 테두리 대 `--surface`는 다크 약 4.6:1, 라이트 약 4.4:1로 비텍스트 3:1을 넘는다.
- 포커스: 사이트 공통 `3px solid var(--accent)` 링. hover는 채움을 바꾸지 말고 테두리나 그림자 정도만 바꾼다(가이드에 hover 규정은 없다).
- 누른 뒤에는 `disabled` + `aria-busy="true"`로 두 번 누름을 막는다. 리디렉트 전에 오류가 나면 기존 `data-error` 상자를 쓴다.

### 로그인 후 상태

- 제목 "Account / アカウント". 그 아래 한 줄로 "Signed in with Google as a@b.com"(`signedInAs` 확장). Google 프로필 사진은 쓰지 않는다. About이 저장한다고 밝힌 것은 이메일과 id뿐이고, 사진은 googleusercontent에 외부 요청을 만든다.
- 두 혜택을 그대로 **두 카드 링크**로 이어 준다. "My list"(저장 수가 있으면 표시)와 "Send a cafe or correction". 로그인 전에 약속한 두 가지가 로그인 후 첫 화면에 같은 순서로 보이게 한다.
- `?next=`가 있으면 지금처럼 바로 그 페이지로 돌려보낸다(계정 페이지에 머물지 않는다).
- 그 아래 "My submissions", 관리자면 "Review".
- 맨 아래 조용한 구역에 "Sign out"(보통 버튼)과, 구분선 뒤에 "Delete my account"(위험 스타일, 설명 한 줄)를 둔다. 지금은 Sign out이 위쪽 링크 줄에 섞여 있다.

### 기존 토큰·컴포넌트로 되는 것
- 카드·여백·글자: `--surface`, `--border`, `--radius`, `--space-*`, `--text-sm`, `--text-muted`, `.button`, `.tap`, `notice-box`.
- 문구: `signInTitle`, `signInGoogle`, `signedInAs`, `navMyList`, `submitTitle`은 이미 있다. `signInWhy`는 리드와 두 항목으로 나눈다.
- `?next=` 흐름은 이미 있다.

### 새로 필요한 것
- 토큰 3쌍(다크·라이트 값). 예: `--gsi-bg`, `--gsi-border`, `--gsi-text`. 색 리터럴은 `tokens.css`에만 둔다는 규칙 때문이다. design-system.md 대비 표에 한 줄 추가.
- 공식 G 로고 SVG 하나(Google 다운로드 묶음에서. 직접 그리지 않는다).
- About "If you sign in" `h2`에 `id`(예: `id="sign-in"`, JA 쪽도). 개인정보 한 줄이 그 절로 바로 간다.
- 문구 키: `signInLead`, `signInBenefitSave`(+설명), `signInBenefitSend`(+설명), `signInPrivacy`, `signInSkip`, `signInContextSave`, `signInContextSend`.

### 계획서 Done when 문장 후보
- When a signed-out visitor opens the account page on a 375 px screen, they should see the heading "Sign in", one line saying browsing needs no account, exactly two benefits (save to My list, send a cafe or correction), a Google button, a privacy line linking to About, and a "keep browsing" link, all without horizontal scrolling.
- The Google button should use Google's official Dark theme colours in the dark theme and Light theme colours in the light theme, with the standard full-colour G logo, the label "Sign in with Google / Googleでログイン", and a 44 px tap height.
- When someone arrives from "Sign in to save" on a cafe page, the sign-in page should say so in one line, and after signing in they should land back on that cafe page.
- When signed in, the account page should show the signed-in email and links to My list and to sending a cafe before anything else, with Sign out and Delete my account at the bottom.

## 열린 질문
1. 글꼴: 가이드는 Google Sans Medium을 지정한다. 사이트 글꼴은 DM Sans와 시스템 일본어 글꼴이다. Google Sans를 웹 글꼴로 들일지, 사이트 글꼴로 두고 작은 차이를 받아들일지는 창업자가 정한다(라이선스·배포 경로 확인 필요).
2. 일본어 버튼 문구는 지금 「Googleでログイン」이다. GIS 공식 렌더의 일본어 문구(띄어쓰기 여부 등)는 확인하지 못했다. 맞출지 정한다.
3. 카페 상세에서 "Sign in to save"를 누를 때, 페이지 이동(지금 방식) 대신 그 자리에서 작은 설명 + Google 버튼을 펼칠지. OAuth가 어차피 페이지를 떠나서 이득은 작다. 추천은 지금 방식 유지.
4. 로그인 후 My list 카드에 저장 수를 보여 줄지(요청 하나 더 생김).
5. 위 레퍼런스 다수(Linear, Raycast, Letterboxd, Figma, Notion, Retty, Mapstr)를 직접 보지 못했다. 필요하면 실제 브라우저로 스크린샷을 보고 보충한다.
