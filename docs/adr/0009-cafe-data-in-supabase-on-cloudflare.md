# ADR-0009: 카페 데이터를 Supabase에 두고, Cloudflare Workers에서 요청할 때 그린다

- 상태: 승인됨 (2026-12-07, 창업자 지시: "카페 데이터는 DB에 넣어", "Keep CSV를 없애", "배포를 Cloudflare와 내 도메인 서브도메인으로", 렌더링은 "요청할 때 그리기")
- 날짜: 2026-12-07 (웹 사실 확인일 동일)
- 근거: [ADR-0008](0008-supabase-auth-and-user-data.md)의 결정 6을 뒤집는다. [ADR-0002](0002-four-sheet-data-model-and-csv-build.md)(CSV 빌드)와 [ADR-0006](0006-hosting-github-pages.md)(GitHub Pages)을 대체한다. [ADR-0001](0001-static-site-and-light-pwa.md)의 "정적 사이트"를 바꾼다.
- 계획: [06-cafes-in-db.md](../plans/06-cafes-in-db.md)

## 배경

- 지금 카페 데이터는 `data/*.csv` 4개에 있다. 바꾸려면 CSV를 고치고 PR을 올리고 다시 배포해야 한다.
- plan 05로 로그인과 카페 등록·수정 요청이 생겼다. 그런데 관리자가 요청을 승인해도 CSV를 손으로 고쳐야 사이트에 반영된다.
- 창업자 결정(2026-12-07):
  - 카페 데이터를 DB(Supabase)에 넣고 CSV는 없앤다.
  - GitHub Pages 대신 Cloudflare에 배포하고, 창업자 도메인의 서브도메인을 쓴다.
  - 페이지는 방문할 때 DB를 읽어서 그린다(짧게 캐시).

## 결정

1. **카페 데이터는 Supabase Postgres에 둔다.** 테이블은 지금의 시트 4개(`stations`, `chains`, `cafes`, `methods`)를 그대로 옮긴다. 컬럼 이름도 같게 한다.
2. **데이터 규칙은 DB가 지킨다.** 지금 `src/lib/validate.ts`가 CSV에서 검사하는 규칙을 `check` 제약, 외래 키, 트리거로 옮긴다. 예: 상태 코드, 슬러그 형식, 좌표 범위, `https?://` 링크, 체인 매장은 자기 방법을 갖지 않음.
3. **누가 읽고 쓰나(RLS):**
   - 누구나(anon) 공개 컬럼을 읽는다.
   - 쓰기는 관리자(`admins`)만 한다.
   - `internal_note`는 공개하지 않는다. 관리자만 읽는 별도 테이블로 뺀다.
4. **요청이 승인되면 바로 사이트에 나온다.** 관리자는 계정 페이지에서 요청을 보고 카페 행을 고친 뒤 승인한다. 재배포는 필요 없다.
5. **호스팅은 Cloudflare Workers(정적 자산 포함)다.**
   - Astro `@astrojs/cloudflare` 어댑터를 쓴다.
   - 목록·상세 페이지는 요청 때 Supabase를 anon 키로 읽어 HTML을 만든다.
   - Worker는 읽은 데이터를 메모리에 60초 동안 들고 있고, 브라우저는 페이지를 60초 동안 다시 쓸 수 있다. 데이터가 작아서 Cloudflare 엣지 캐시는 쓰지 않는다.
   - Cloudflare는 새 프로젝트에 Pages보다 Workers를 권한다.
6. **주소는 `espresso-japan.juha.dev`다**(창업자 도메인 `juha.dev`). 그래서 `base`는 `/`가 된다.
   - "esso"는 ExxonMobil의 주유소 브랜드와 겹쳐서 풀어 쓴 `espresso-japan`을 골랐다.
7. **비밀:**
   - `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`는 Cloudflare의 환경변수로 넣는다.
   - service role 키는 여전히 어디에도 넣지 않는다.
8. **CSV는 한 번만 들여온다.** 수집한 데이터(`docs/research/cafe-data/`)는 import 스크립트로 시드 SQL을 만든다. 그 뒤 `data/`, `csv-parse`, CSV 검사 스크립트를 지운다.

## 고려한 대안

| 대안 | 기각 이유 |
|---|---|
| CSV 유지(ADR-0008 결정 6) | 승인할 때마다 손으로 CSV를 고치고 PR을 올려야 한다. 창업자가 뒤집었다 |
| DB + 빌드 때 읽기 + 정적 배포 | 변경이 다음 배포 때 나온다. 창업자가 "요청할 때 그리기"를 골랐다 |
| DB + 브라우저에서 읽기 | 모든 페이지가 Supabase를 불러온다. 상세 페이지가 빈 HTML이 되어 검색에 불리하다 |
| Cloudflare Pages | 아직 동작하지만 Cloudflare의 새 기능은 Workers 쪽에 들어간다 |

## 결과

- **좋은 점:**
  - 승인한 내용이 바로 나온다.
  - 데이터 규칙이 SQL 한 곳에 모인다.
  - 페이지는 여전히 완성된 HTML이라 검색 엔진이 읽을 수 있다.
- **나쁜 점과 위험:**
  - **Supabase가 멈추면 공개 페이지도 멈춘다.** ADR-0008의 "공개 페이지는 Supabase 없이 동작" 약속이 깨진다.
    - 무료 프로젝트는 활동이 적으면 일시 정지된다.
    - 완화책: 사이트에 방문이 있으면 DB 요청이 생겨서 정지되기 어렵다.
  - 빌드 결과(`dist/`)를 읽던 테스트를 서버 응답을 읽는 테스트로 바꿔야 한다. 이 테스트는 로컬 Supabase가 있어야 돈다.
  - 데이터 변경 이력이 git에 남지 않는다. `updated_at`과 `updated_by` 컬럼으로 대신 남긴다.
  - Cloudflare 무료 Workers에는 요청과 CPU 한도가 있다. 이 사이트 규모면 충분하지만 지켜본다.
- **링크가 바뀐다.** `underthesun7213.github.io/anyone-can-build-coffee/...` 링크는 새 서브도메인으로 옮겨진다. GitHub Pages에는 옮겨졌다는 안내 페이지 하나를 남긴다.

## 출처

- [Cloudflare: Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)
- [Astro: @astrojs/cloudflare](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)
- [Cloudflare: Migrate from Pages to Workers](https://developers.cloudflare.com/workers/static-assets/migrate-from-pages/)
