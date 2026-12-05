# scrollbar-toc 워크스페이스 패키지 테스트 부채 (2026-12-05)

`packages/scrollbar-toc` 이전과 고도화(`docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`)에서 지금 검증하지 못했거나 의도적으로 생략한 항목입니다. 각 항목은 재현 조건, 생략 이유, 남은 위험, 실행이 필요해지는 시점 순서로 적습니다.

## 0. 이번 기준선 (Chromium, Bun 1.4.5)

- `bun test`: 312건 통과(22개 파일, 그중 `packages/scrollbar-toc` 105건 8개 파일).
- macOS E2E: 새 프로덕션 빌드에서 `bunx playwright test` 전체 2501건이 두 번 연속 통과했습니다(`@visual` 488건 포함, 기준 이미지 변경 없음, 재시도 없음). `interaction/scrollbar-toc.e2e.ts`는 53건(새 10건 포함)입니다. 새 10건 중 7건과 같은 제목 헤딩 이동 1건은 패키지 이전 전 코드(`73e391d`) 빌드에서 실패합니다. 본문 요소 교체 1건은 컨테이너를 고정하던 리뷰 전 래퍼 빌드에서, 포커스 복원 1건은 복원을 지운 변형 빌드에서 실패합니다.
- Linux E2E: CI e2e 잡 조건(`mcr.microsoft.com/playwright:v1.65.2-noble` aarch64, `--cpus=4`, `CI=true`, 워커 2, `fonts-noto-cjk` 설치와 `fonts-wqy-zenhei` 제거)에서 `bun run test:e2e:ci` 2013건 통과(7.3분).
- `bun run test:consumer`: tarball 4개 설치, 타입체크, `next build --webpack`, `next start`, Playwright 2건 통과(macOS · 같은 Linux 컨테이너).
- 깨끗한 체크아웃(Git 추적 파일과 새 파일만 복사, `dist` · `node_modules` 없음)에서 `bun install --frozen-lockfile` 뒤 `prepare`가 `packages/scrollbar-toc/dist`를 만들고 `bun run typecheck` · `bun test`가 통과했습니다.

## 1. 실행 환경

1. **Linux CI에서의 새 E2E와 소비자 검증** (해결: 2026-12-05 통합 검증)
    - CI 잡 조건을 재현한 Linux 컨테이너(aarch64)에서 `bun run test:e2e:ci` 2013건, `bun run test:consumer`, `typecheck` · `verify` · `bun test` · `build:packages`가 통과했습니다.
    - 남은 위험: GitHub Actions 러너는 x86_64 이므로 첫 CI 실행 결과로 아키텍처 차이를 확인합니다.
2. **Safari 16.4 · Firefox 113의 `scrollTo({ behavior: 'instant' })`와 `getClientRects` 판정**
    - 재현 조건: `browserslist` 하한 브라우저에서 동작 줄이기를 켜고 항목 클릭, `hidden` 헤딩이 있는 문서에서 인디케이터 수 확인.
    - 생략 이유: Playwright 프로젝트가 Chromium 하나뿐입니다.
    - 남은 위험: `ScrollBehavior`의 `'instant'`를 모르는 엔진이면 `scrollTo`가 `TypeError`를 던져 이동하지 않습니다.
    - 필요 시점: WebKit · Firefox 프로젝트를 E2E에 넣을 때, 또는 패키지를 공개 배포하기 전.
3. **실제 터치 기기(굵은 포인터)에서의 숨김**
    - 재현 조건: `1024px` 이상 터치 태블릿에서 `/examples/tech-blog` 열기.
    - 생략 이유: Chromium 에뮬레이션으로만 확인했습니다.
    - 남은 위험: 마우스와 터치를 함께 쓰는 기기에서 주 포인터 판정이 기기마다 다릅니다.
    - 필요 시점: 실기기 점검 라운드.

## 2. 동작

1. **펼친 묶음이 트랙에 다 들어가지 않는 문서의 배치 정책** (해결: 2026-12-05 넘침 포개기)
    - 정책: 트랙 위에서 서로 가장 가까운 이웃 두 항목을 인디케이터 하나로 포개기를 다 들어갈 때까지 반복합니다(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 결정 4, `docs/bug/2026-12-05-scrollbar-toc-overflow-overlapping-groups.md`).
    - 단위 테스트: `track-layout.test.ts` `트랙 넘침 포개기` 7건(가장 가까운 쌍 · 같은 거리의 문서 앞쪽 쌍 · 반복 포개기 · 소수 오차와 상관없는 고른 포개기 · 트랙 순서와 문서 순서가 다른 문서 · `900px` 뷰포트 `h2` 200개 · 무작위 300건의 배치 불변식), `render-groups.test.ts` `포갠 인디케이터` 4건과 포개지 않은 마크업 고정, `create-scrollbar-toc.test.ts` `포갠 인디케이터` 5건(라벨 · 수 · 이동 · 대표가 아닌 헤딩의 활성 · 문서 끝 기억 · 다시 포갠 뒤 포커스)과 포개지 않은 문서의 마크업 고정.
    - E2E: `interaction/scrollbar-toc.e2e.ts` `ScrollbarToc 넘침 포개기` 3건(`/examples/tech-blog` `1440x900`에 `h2` 200개를 덧붙여 모든 인디케이터가 트랙 안에서 겹치지 않고 가운데 점이 자기 자신으로 맞는지, 포갠 인디케이터 클릭 이동과 활성, 키보드 포커스를 둔 채 뷰포트 높이 `720px`로 다시 포갠 뒤 포커스). 통합 검증에서 macOS · Linux(Docker) 전체 E2E 와 함께 통과했습니다(`docs/PROCESS.md`).
    - 남은 위험: 포갠 인디케이터의 모양이 포개지 않은 항목과 같아, 몇 개를 포갰는지는 `data-heading-count`와 펼친 라벨 순서로만 알 수 있습니다(같은 모양 유지로 결정, `docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 후속 사용자 결정 3).
2. **실행 중 `html`의 `dir` 변경**
    - 재현 조건: 인디케이터가 그려진 뒤 `document.documentElement.dir`를 바꾸고 다른 변화 없이 둠.
    - 생략 이유: 방향은 그릴 때 읽으며 `html` 속성 변화는 관찰하지 않습니다. E2E는 `resize`를 보내 다시 그린 뒤 확인합니다.
    - 남은 위험: 다음 재계산 전까지 인디케이터가 이전 방향 가장자리에 남습니다.
    - 필요 시점: 런타임에 문서 방향을 바꾸는 화면이 생길 때.
3. **다시 그린 뒤 포커스 복원의 브라우저 확인** (해결: 2026-12-05 통합 검증)
    - Chromium(macOS · Linux)에서 확인했고 E2E `키보드 포커스가 항목에 있는 채 인디케이터를 다시 그려도 같은 헤딩의 새 항목에 포커스가 남고 라벨이 펼쳐진 채다`로 고정했습니다. 포커스 복원을 지운 변형 빌드에서 이 E2E가 실패합니다(포커스가 `body`로 감).
    - 남은 위험: WebKit · Firefox 에서의 프로그래밍 방식 포커스와 `:focus-visible` 유지는 1-2와 같은 시점에 확인합니다.
4. **헤딩 수백 개 문서의 스크롤 중 비용**
    - 재현 조건: 헤딩 200개 이상 문서에서 스크롤 성능 프로파일.
    - 생략 이유: 활성 판정은 예전과 같이 프레임마다 모든 헤딩의 `getBoundingClientRect`를 읽습니다. 캐시하면 "문서 높이가 그대로인 채 본문만 밀리는" 경우의 판정이 낡습니다.
    - 남은 위험: 매우 긴 문서에서 스크롤 프레임 비용이 커질 수 있습니다.
    - 필요 시점: 긴 문서 화면을 실제로 둘 때.
5. **크기 변화 없이 교체되는 컨테이너**
    - 재현 조건: `containerSelector` · `containerRef`가 가리키는 본문 요소를 높이가 같은 새 요소로 바꾸고, 문서 · `body` · 창 크기와 `contentKey`가 그대로인 경우.
    - 생략 이유: 다시 그릴 때마다 컨테이너를 새로 찾지만, 다시 그리는 계기는 크기 변화 · 컨테이너 내용 변화 · 창 `resize`뿐입니다. 이전 래퍼와 같은 한계이고, 사용 안내가 이 경우 `contentKey`를 바꾸라고 합니다. 문서 전체를 `MutationObserver`로 보면 계기는 생기지만 모든 화면에서 관찰 비용이 듭니다.
    - 남은 위험: 다음 재계산 전까지 인디케이터가 떨어진 이전 본문의 항목을 보이고, 누르면 떨어진 헤딩의 상자 위치가 `0`이라 현재 위치에서 `scrollOffset`만큼 위로 이동합니다.
    - 필요 시점: 높이가 같은 본문을 바꿔 끼우면서 `contentKey`를 넘기지 않는 화면이 생길 때.
6. **포갠 인디케이터의 시각 기준 이미지**
    - 재현 조건: 트랙에 다 들어가지 않는 문서(예: `/examples/tech-blog` `1440x900`에 `h2` 200개)에서 접힌 상태와 펼친 상태 화면.
    - 생략 이유: 쇼케이스에 넘치는 문서 화면이 없어 `@visual` 기준 이미지를 만들 화면이 없습니다. 기하 · 상호작용은 E2E 3건이 단언합니다.
    - 남은 위험: 포갠 인디케이터의 모양(막대 폭 · 라벨 말줄임)이 바뀌어도 시각 회귀로 잡히지 않습니다.
    - 필요 시점: 넘치는 긴 문서 화면을 쇼케이스에 둘 때.

## 3. 배포

1. **레지스트리 방식의 `scrollbar-toc` 아이템 설치**
    - 재현 조건: `bunx shadcn@latest add @sharpening/scrollbar-toc`.
    - 생략 이유: `@sharpening/scrollbar-toc`가 npm에 없어(404) 의존성 설치가 실패합니다. 레지스트리 소비자 처리는 사용자 결정 대기입니다.
    - 남은 위험: 레지스트리 방식으로는 `ScrollbarToc`를 설치할 수 없습니다.
    - 필요 시점: 배포 이름 · npm 게시 · 레지스트리 처리 결정 뒤.
2. **pnpm · npm으로 tarball 4개 설치**
    - 재현 조건: `pnpm add <tarball 4개>`, `npm install <tarball 4개>`.
    - 생략 이유: 소비자 검증은 bun만 실행합니다.
    - 남은 위험: 필수 peer `@sharpening/scrollbar-toc`를 파일 tarball로 줄 때 `unmet peer` 경고 외의 차이가 있을 수 있습니다.
    - 필요 시점: 설치 문서를 다른 패키지 매니저 기준으로 넓힐 때.
