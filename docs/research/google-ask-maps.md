# 경쟁 확인: Google 지도 "Ask Maps"

Status: 할 일 (M0) · 기록일: 2026-11-20

## 왜 확인해야 하나

Google 지도에 자연어로 질문하면 답해 주는 **Ask Maps** 기능이 있다. "시부야에서 반자동 머신으로 에스프레소 내리는 카페" 같은 질문에 제대로 답한다면, 이 프로젝트가 풀려는 문제를 Google이 이미 풀고 있는 셈이다.

이 확인은 PRD v0.4의 두 곳과 바로 연결된다.
- **§14 M0 불확실성 테스트:** "Google에서 2분 안에 추출 방식을 알 수 없는 카페"를 셀 때, Ask Maps로 물어보는 것도 "Google에서 찾기"에 포함해야 한다.
- **§15 중단 조건:** 지금은 "Google 지도나 타베로그가 추출 방식으로 **필터**할 수 있게 되면 종료"다. 자연어 답변이 충분히 정확하다면 필터가 없어도 같은 결과일 수 있다.

## 직접 테스트할 것

### 질문 세트

출시 지역(시부야·오모테산도·메이지진구마에(하라주쿠))에서, 영어·일본어·한국어로 같은 질문을 던진다.

| # | 영어 | 일본어 |
|---|---|---|
| Q1 | Cafes near Shibuya with a semi-automatic espresso machine | 渋谷 セミオート エスプレッソマシン カフェ |
| Q2 | Siphon coffee near Omotesando | 表参道 サイフォン コーヒー |
| Q3 | Hand drip coffee near Harajuku, not batch brew | 原宿 ハンドドリップ バッチブリューではない |
| Q4 | Cafes in Shibuya that pull espresso by hand, not push-button machines | 渋谷 全自動ではないエスプレッソ カフェ |
| Q5 | AeroPress or French press coffee near Omotesando | 表参道 エアロプレス フレンチプレス |
| Q6 | Cafes near Shibuya where iced coffee isn't pre-made | 渋谷 アイスコーヒー 作り置きではない カフェ |
| Q7 | Specialty coffee near Meiji-jingumae that isn't a chain | 明治神宮前 チェーンではない スペシャルティコーヒー |
| Q8 | What espresso machine does {cafe name} use? (알려진 카페 3곳) | {店名} エスプレッソマシン 何 |

### 질문마다 기록할 것

- 추천한 카페 목록
- 근거로 보여준 출처(리뷰, 웹사이트, 사진 등)와 그 날짜
- **정답 여부:** 카페 공식 사이트·메뉴·자체 게시물과 비교해 맞음 / 틀림 / 확인 불가
- 답을 얻기까지 걸린 시간
- 같은 질문을 다시 했을 때 답이 같은지(일관성)

### 확인할 약점 후보

- 지어낸 정보(없는 장비·메뉴를 있다고 함)
- 출처나 확인 날짜를 보여주지 않음
- 리뷰가 적은 작은 카페를 놓침
- 반자동과 전자동, 핸드드립과 배치 브루를 구별하지 못함
- 언어마다 답의 질이 다름
- 같은 질문에 답이 매번 다름

## 판단 기준 (초안, 테스트 전에 확정할 것)

- Ask Maps가 Q1–Q7의 **70% 이상**에서 맞는 카페를 출처와 함께 답한다 → 차별점이 약하다. 계속할지 다시 판단한다.
- 정답률이 낮거나, 출처나 날짜를 보여주지 않는다 → **"출처와 확인 날짜가 붙은 정보"**가 차별점이 될 수 있다. PRD 포지셔닝에 반영한다.
- 결과에 따라 §15 중단 조건을 "필터"에서 "필터 또는 신뢰할 만한 자연어 답변"으로 바꿀지 결정한다.

## 결과

### 창업자 직접 사용 (2026-12-10, 정식 테스트 아님)

- 시부야·오모테산도·하라주쿠 인근으로 물어봤을 때 **찾아 주는 것으로 보인다.** 추천은 한 번에 **4–6곳**.
- 질문별 답 목록, 출처, 정답 여부는 기록하지 않았다. 그래서 위 판단 기준(70%)으로는 아직 판정할 수 없다.

**창업자 판단 (원문):**
> 내가 생각하기에 내 앱의 차별성은 브라우징임. 저건 매번 물어보지 않으면 안되는거

번역: "I think this app's difference is browsing. With Ask Maps you have to ask every single time."

### Claude 테스트 (2026-12-10, 데스크톱 웹, 영어, 창업자 계정으로 로그인)

질문은 plan 08 기준("머신이 있나")으로 바꿨다. 위 Q1–Q8(반자동·사이폰 등 세부 추출 방식)은 지금 사이트의 질문이 아니라서 쓰지 않았다. 질문마다 새 대화로 시작했다.

**A. 지역 질문: "Cafes near {역} Station that have an espresso machine"**

| 역 | 추천 수 | 추천한 카페 | 우리 DB와 대조 |
|---|---|---|---|
| 시부야 | 6 | Double Tall Coffee Bar, OBSCURA COFFEE ROASTERS Front, ABOUT LIFE COFFEE BREWERS, Streamer Coffee Company Shibuya, THE ROASTERY BY NOZY COFFEE, WHITE GLASS COFFEE | About Life·Nozy는 DB에 있고 머신 있음으로 일치. 나머지 4곳은 DB에 없음 (확인 불가) |
| 오모테산도 | 5 | LATTEST, PHILOCOFFEA 表参道店, THE ROASTERY BY NOZY COFFEE, iff coffee roastery aoyama, Bread, Espresso & | LATTEST·Nozy 일치. 나머지 3곳은 DB에 없음 |
| 하라주쿠 | 5 | Streamer Coffee Company Harajuku, THE ROASTERY BY NOZY COFFEE, Kopikalyan, ANAKUMA CAFE Harajuku, CAFE REISSUE | Nozy 일치. 나머지 4곳은 DB에 없음 |

- 세 질문 모두 **스페셜티 카페만** 나왔다. 우리 DB에서 머신이 있는 도토루 12곳, 털리스 7곳은 한 곳도 나오지 않았다.
- 답마다 5–6곳에서 끝난다. "전부 보여 줘"에 해당하는 목록은 없다.
- 각 카페 설명은 리뷰 요약이다 ("Reviewers frequently celebrate…"). **확인 날짜는 없다.**
- 우리 DB와 겹친 카페(About Life, Nozy, LATTEST)는 모두 맞았다. 틀린 답은 보지 못했다.

**B. 단일 카페 질문**

| 질문 | Ask Maps 답 | 우리 DB | 결과 |
|---|---|---|---|
| Does Meikyoku Kissa Lion in Shibuya have an espresso machine? | No. 쇼와 초기부터의 전통 추출, 라테·카푸치노 없음 | espresso_none | 맞음 |
| Does Doutor Coffee Shop Harajuku Takeshita-guchi make coffee with an espresso machine? | Yes. 에스프레소·라테는 머신, 드립 블렌드는 별도 자동 기계 | espresso_machine | 맞음 |

- 두 답 모두 "Sources" 버튼이 있다 (내용은 열어 보지 않았다). 날짜는 없다.

**정리**

- **정확도는 이번 표본에서 높다.** 대조할 수 있었던 5건(겹친 카페 3곳 + 단일 질문 2건)은 모두 맞았다. 표본이 작아서 위 70% 기준으로 판정하기엔 부족하지만, "구글은 틀린다"는 주장은 할 수 없다.
- **차이는 정확도가 아니라 방식이다.** 한 번에 5–6곳, 스페셜티 위주, 질문해야 나온다. 체인 매장처럼 "근처 아무 데나 머신 있는 곳"은 지역 질문에 나오지 않고, 이름을 알아야 물어볼 수 있다. 창업자 판단(브라우징)과 맞는다.
- **새 카페 11곳 추가 (2026-12-11):** 위 표에서 "DB에 없음"인 11곳 모두, 각 카페의 Google 지도 등록 사진으로 머신 음료(에스프레소, 라테 아트, 메뉴판)를 확인하고 넣었다 (`supabase/migrations/20261211090000_google_photo_cafes.sql`).
  - 창업자 결정 (원문): "구글 리뷰 이미지로 확인해서 넣어" / "가게 등록 이미지도 있고"
  - 가게가 올린 사진("By owner")은 `cafe_social`, 방문자 사진은 `third_party`로 적었다. 그래서 `third_party`의 표시 이름을 "Article"에서 "Article or review"(記事・レビュー)로 바꿨다.
  - 6곳은 가게 사진, 5곳은 방문자 사진. ANAKUMA CAFE는 2022-10 메뉴 사진뿐이라 메모에 다시 확인하라고 적었다. iff는 공사로 12-16경까지 임시 휴업 (메모).
