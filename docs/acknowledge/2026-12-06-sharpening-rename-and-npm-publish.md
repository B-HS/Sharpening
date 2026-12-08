# 이름 변경(Sharpening)과 npm 공개 배포

## 배경

skills 작성이 끝난 뒤 배포 방식을 정했습니다. 그동안 패키지와 문서는 `sharpning`이라는 표기를 썼고, GitHub 저장소 이름은 `Sharpening`이었습니다. 2026-12-06 사용자의 지시로 아래와 같이 정했습니다.

## 사용자 결정

1. 저장소는 GitHub 에 공개하고, 주 사용자는 사용자 본인입니다.
2. 이름은 GitHub 저장소 이름을 따릅니다. 패키지, 문서, skills 의 `sharpning` 표기를 모두 `sharpening`으로 바꿉니다.
3. 패키지는 npm 공개 레지스트리에 `@sharpening` 스코프로 올립니다: `@sharpening/css`, `@sharpening/shadcn`, `@sharpening/native`, `@sharpening/scrollbar-toc`.
4. 패키지 4개의 라이선스는 MIT 입니다.
5. shadcn 레지스트리 JSON 은 npm 패키지에 함께 넣고 npm CDN 주소로 씁니다. 따로 호스팅하지 않습니다.
6. 쇼케이스 사이트는 지금은 인터넷에 배포하지 않습니다(2026-12-09 사용자 결정으로 바뀜: 아래 세 번째 후속 절).

## 조회 결과 (2026-12-06)

- npm 레지스트리에 `sharpening` 패키지와 `@sharpening/css` · `shadcn` · `native` · `scrollbar-toc` 패키지가 없었습니다(HTTP 404). `@sharpening` 스코프로 공개된 패키지는 0개였습니다.
- 조직 · 계정 이름 `sharpening`은 레지스트리 응답이 존재하지 않는 이름과 같았습니다(`Scope not found`). 스코프를 실제로 쓸 수 있는지는 npm 에서 조직을 만들 때 확정됩니다.

## 메인 세션 결정

- 표기는 세 가지를 일괄로 바꿨습니다: `sharpning` → `sharpening`, `Sharpning` → `Sharpening`, `SHARPNING` → `SHARPENING`. 대상은 추적 파일 161개의 1360곳이고, 기록 문서(`docs/bug`, `docs/feedback`, `docs/acknowledge`, `docs/history`) 안의 표기도 함께 바꿨습니다. 옛 표기는 이 문서에만 남깁니다.
- 파일 이름도 바꿨습니다: `packages/css/sharpening.css`, `.claude/skills/sharpening-design` · `sharpening-review` · `sharpening-extend` · `sharpening-verify`, `docs/feedback/2026-12-04-sharpening-is-the-goal-not-source-product-update.md`.
- 토큰과 클래스 접두사(`--sp-*`, `.sp-*`, `Sp*`)는 그대로 둡니다.
- 문서에 있던 로컬 절대 경로(사용자 홈 디렉터리)는 저장소 루트 기준 표기로 바꿨습니다. 로컬 작업 폴더 이름은 저장소에서 다루지 않습니다.
- 이름이 한 글자 늘면서 컴포넌트 문서 머리의 `REGISTRY ITEM` 칸에서 레지스트리 이름이 낱말 중간에서 접혔습니다(`@sharpening/butto` · `n`). 슬래시 뒤에 줄바꿈 기회(`<wbr />`)를 두어 스코프와 이름 사이에서 접히게 했습니다(`apps/showcase/src/widgets/component-doc/component-doc-head.tsx`).
- 시각 기준 이미지 487장 중 335장이 바뀌었습니다(헤더 로고와 이름이 든 문구). 이전 이미지와 비교해 크기가 달라진 것은 1장(`components/select` 데모 무대, 높이 `701` → `700`)뿐입니다. `380px` 헤더는 macOS 와 Linux(`fonts-noto-cjk`)에서 넘치지 않습니다.
- 원본 npm 패키지 `scrollbar-toc`는 그대로 둡니다. 새 패키지 `@sharpening/scrollbar-toc`와 이름이 겹치지 않습니다.

## 후속 사용자 결정 (2026-12-06)

게시 준비 도중 사용자의 지시로 아래 4건을 정했습니다.

1. 게시는 GitHub 에서 npm 으로 합니다. 사용자가 npm 토큰을 GitHub 저장소 시크릿으로 제공하고, 버전 태그를 올려 검증이 끝날 때마다 그 태그 버전으로 패키지를 게시합니다.
2. `README.md`는 영어를 기본으로 씁니다(루트와 패키지 4개).
3. 패키지 `author`는 `Hyunseok Byun`입니다.
4. 레지스트리 주소의 기본 CDN 은 jsDelivr, 대안은 unpkg 입니다.

## 두 번째 후속 사용자 결정 (2026-12-06)

1. 게시 방식은 첫 게시만 저장소 시크릿 토큰으로 하고, 그 뒤 trusted publishing(OIDC)으로 옮깁니다. 옮긴 뒤에는 토큰 시크릿을 지웁니다.
2. skills 는 GitHub Pages 에 `.zip` 묶음과 설치 스크립트(`.sh`)를 함께 올리고, 사용자가 터미널에서 설치 스크립트를 실행해 설치합니다. 설치 화면은 보기 좋고 대화형인 TUI 로 만듭니다.
3. 묶음에는 다른 프로젝트에서 Sharpening 을 쓰기 위한 사용자용 skills(패키지 설치 · 설정, 화면 만들기, 규칙 점검)를 새로 만들어 넣고, 필요한 규칙 · 컴포넌트 · 패턴 · 어댑터 문서 사본을 함께 넣습니다. 저장소의 skills 4개는 그대로 둡니다.
4. Pages 의 묶음은 버전 태그 때 npm 게시와 같은 실행에서 갱신합니다.
5. GitHub Pages 는 메인 세션이 `gh`로 켭니다(배포 방식 GitHub Actions).

## 두 번째 후속 결정의 메인 세션 결정

- 사용자용 skills 이름은 저장소 skills 와 겹치지 않게 `sharpening-setup` · `sharpening-ui` · `sharpening-ui-review`로 둡니다. 원본은 `distribution/skills/`, 설치 스크립트는 `distribution/install.sh`, 묶음 생성은 `bun run skills:bundle`, 운영 문서는 `docs/memory/skills-distribution.md`입니다.
- 설치 화면 문구와 안내 페이지는 README 와 같이 영어, skill 본문은 함께 묶이는 문서와 같이 한국어입니다.
- 프리릴리스 태그(이름에 `-`가 든 태그)는 npm 에 `next`로 게시하고 Pages 는 갱신하지 않습니다. Pages 의 기본 묶음이 `latest` 패키지와 같은 버전을 가리키게 하기 위해서입니다(결정 4번의 취지).

## 세 번째 후속 사용자 결정 (2026-12-09)

1. 쇼케이스 사이트를 GitHub Pages(`https://b-hs.github.io/Sharpening/`)에 올립니다.
2. skills 설치 안내 페이지를 쇼케이스 안의 페이지로 통합합니다. 설치 스크립트와 묶음 파일은 같은 사이트의 최상위 경로에 그대로 둡니다.

## 세 번째 후속 결정의 메인 세션 결정

- 정적 내보내기와 `/Sharpening` 경로 접두어는 Pages 빌드(`bun run pages:build`, 환경 변수 `SHOWCASE_PAGES_BASE_PATH`)에서만 켭니다. 일반 빌드 · 개발 서버 · E2E 는 그대로이고, Pages 빌드에서는 예전 경로 리다이렉트를 두지 않습니다(정적 내보내기에서 동작하지 않고 Pages 에는 옛 링크가 없음). 운영 문서는 `docs/memory/pages-site.md`입니다.
- skills 설치 안내 페이지는 쇼케이스 `/skills`입니다. 묶음 생성기의 별도 안내 페이지(`index.html`)는 없앴습니다. 커밋과 zip SHA-256 은 같은 실행에서 만든 묶음 값을 Pages 빌드에만 넣어 보입니다.
- 진입점은 첫 화면 버튼(모든 폭)과 헤더 셀 `Skills 설치`(640px 이상)입니다. 380px 헤더는 Linux CI 글꼴 기준 여유가 약 3px 이라 헤더 셀을 더 둘 수 없습니다.
- 자동 배포는 지금처럼 정식 버전 태그에서 npm 게시가 성공한 뒤에만 합니다. 태그 게시는 사이트 조립이 성공한 뒤에 합니다. 수동 실행 입력 `deploy_pages`(기본 `false`)를 `true`로 주면 npm 게시 없이 그 커밋의 사이트를 배포하며, 2026-12-09 에 사용자의 요청으로 이 방식으로 첫 배포를 했습니다.

## 미결

- npm 조직 `sharpening` 생성, 게시용 토큰 발급과 저장소 시크릿 등록, 첫 버전 태그는 사용자가 직접 합니다.
- 원본 GitHub 저장소 `scrollbar-toc`와 npm `scrollbar-toc`의 앞으로의 처리는 정하지 않았습니다.

## 적용 시점

- 새 코드와 문서는 `sharpening` 표기만 씁니다. 패키지를 가리킬 때는 `@sharpening/<이름>`을 씁니다.
- 패키지 이름이나 경로처럼 화면에 그리는 식별자를 좁은 칸에 둘 때는 구분자(`/`) 뒤에 줄바꿈 기회를 둡니다.
