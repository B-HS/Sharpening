# scrollbar-toc 워크스페이스 패키지 이전과 고도화

## 배경

`ScrollbarToc`(`packages/shadcn/components/scrollbar-toc.tsx`)는 외부 라이브러리 `scrollbar-toc`(v1.0.3)를 감쌌고, 저장소에는 그 빌드 산출물만 `vendor/scrollbar-toc`에 있었습니다. 사용자의 지시로 원본 소스(`B-HS/scrollbar-toc`, `dev` 브랜치)를 이 저장소의 워크스페이스 패키지로 옮겨 이 저장소 도구로 빌드 · 테스트하고, 빠진 것과 현행 패키지 계약에 맞지 않는 부분을 고쳤습니다.

## 결정

2026-12-05 에 다음과 같이 정했습니다.

### 사용자 결정

- 형태는 별도 워크스페이스 패키지 `packages/scrollbar-toc`입니다.
- `1024px` 이상의 굵은 포인터(터치) 기기에서는 인디케이터를 숨깁니다. `1024px` 미만에서 숨기는 방식과 같은 처리(DOM은 두고 CSS로 숨김)이며, 터치 영역 규칙(`44px`)을 지킵니다.

### 메인 세션 결정

- 작업용 이름은 `@sharpening/scrollbar-toc`, 버전 `0.1.0`, `private: true`(다른 `packages/*`와 같은 lockstep 규칙)입니다. 최종 배포 이름, 라이선스, npm 게시, shadcn 레지스트리 소비자 처리는 나중에 사용자와 정합니다. 원본 `LICENSE`(MIT, 작성자 본인)는 패키지에 그대로 두고 `package.json`의 `license`는 `MIT`입니다.
- 빌드는 다른 패키지와 같이 `tsc` + `scripts/lib/module-specifiers.ts`의 `fixDistImports`로 ESM과 `.d.ts`만 냅니다(`tsdown`, CJS 없음). 깨끗한 체크아웃에서 `dist`가 있도록 `prepare`와 `prepack`에서 빌드합니다.
- API는 새 API만 둡니다. 순수 계산(`core`: 위치 · 트랙 매핑, 스크롤 목표, 활성 판정 상태 전이)과 DOM 계층(`createScrollbarToc(container, options)` -> `{ refresh, destroy }` 컨트롤러)을 하위 경로 exports로 나눕니다. 원본 공개 API(`setScrollToc`, `parseHeading`, `calculateHeadingPositions`, `renderButtons`) 호환층은 두지 않습니다.
- 래퍼가 라이브러리 한계를 메우던 기능(클릭 시점 목표 계산과 최대 스크롤 제한, 소수 위치, 활성 표시와 문서 끝 기억, `scroll-padding` 기반 기본 오프셋, 트랙 하한, 스크롤 불가 시 숨김, 관찰자와 rAF 예약, DOM 계약 속성 부여)을 코어로 옮깁니다. 래퍼는 효과에서 컨트롤러를 만들고 정리 함수에서 `destroy`합니다. 래퍼의 공개 props와 기본값은 유지합니다.
- 원본 결함을 고칩니다: 전역 `history` 패치 제거, 매 프레임 rAF 폴링 제거, 클릭 시점 목표, 소수 위치, 크기 · 내용 변화 재계산, 버튼과 헤딩의 참조 대응(텍스트 일치 제거), `prefers-reduced-motion`이면 즉시 이동, 모든 수준 제외 시 빈 결과(예외 없음)와 수준 타입 `1`~`6`, `??` 기본값, 쓰이지 않는 옵션 제거, 긴 문서에서 묶음이 뷰포트 밖으로 밀리지 않는 상하한 클램프, 라벨 `trim` · 빈 헤딩 · 숨은 헤딩 제외, 코드 규칙 준수, 문서 끝 기억은 사용자 입력(wheel, touch, key)이 오면 지움.
- DOM 계약을 유지합니다: `data-bscroll-toc`, `data-heading-level`, `data-slot="scrollbar-toc-group"`, `data-active`와 `aria-current="location"`, `type="button"`. 인디케이터 위치 공식은 지금과 같게 두고(기준 이미지 보존), 긴 문서 클램프는 지금 뷰포트 안에 들어오는 경우에는 결과가 같아야 합니다.
- 인디케이터는 문서(`html`)의 쓰기 방향을 따라 inline-end 쪽에 둡니다(RTL 문서에서는 네이티브 스크롤바처럼 왼쪽). `DirectionProvider`로 일부만 RTL인 화면은 문서 방향이 LTR이므로 오른쪽 그대로입니다.
- 인디케이터 버튼이 `:focus-visible`이면 라벨이 펼쳐집니다(`packages/css/components.css`). 포커스 표시 한 줄 규칙을 지킵니다.
- `1024px` 미만에서는 지금처럼 DOM을 두고 CSS로 숨깁니다(E2E 계약).
- `packages/shadcn`은 `@sharpening/css`와 같은 방식으로 `peerDependencies` `"@sharpening/scrollbar-toc": "workspace:^"`와 `devDependencies` `"workspace:*"`를 둡니다. 필수 peer를 optional로 바꾸지 않습니다(배포 논의 사안). 레지스트리 빌드(`scripts/build-registry.ts`)는 `workspace:` 범위를 대상 워크스페이스의 실제 버전 범위로 바꿔 내보냅니다. 패키지 묶음(`scripts/pack-packages.ts`)은 의존 순서를 지켜 경합이 없게 합니다. tarball 설치 문서(`docs/adapters`)와 소비자 검증(`scripts/consumer-smoke.ts`, `fixtures/consumer-next`)은 tarball 4개로 갱신하고, 소비자 fixture에 `ScrollbarToc` 사용을 넣어 서버 렌더링 · 빌드 · 브라우저에서 동작을 확인합니다.
- 마지막에 `vendor/`를 지우고 vendor 관련 설정(`.gitignore` 예외, `.prettierignore`, `tsconfig` `exclude`, `apps/showcase`와 `packages/shadcn`의 `file:` 의존)을 정리합니다.
- 원본 GitHub 저장소와 npm `scrollbar-toc`의 앞으로의 처리는 이번 범위가 아닙니다.

## 미결

- 최종 배포 이름, 라이선스, npm 게시, shadcn 레지스트리 소비자 처리(게시 전까지 레지스트리 방식의 `scrollbar-toc` 아이템은 `@sharpening/scrollbar-toc` 의존성을 npm에서 받지 못함).
    - 해소됨(2026-12-06, `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`): 배포 이름은 `@sharpening/scrollbar-toc`, 라이선스는 MIT, 레지스트리 소비자는 npm CDN 주소로 처리하기로 결정했고 패키지는 `private`이 아닙니다. npm 게시 자체는 결정됐지만 아직 하지 않았고, 첫 게시는 사용자 작업(npm 조직 생성, 토큰과 저장소 시크릿 등록, 첫 버전 태그 푸시)으로 남아 있습니다. 첫 게시 전에는 `scrollbar-toc` 아이템의 의존성 설치가 계속 실패합니다(`docs/adapters/nextjs-shadcn.md` 1-1절).

## 적용 시점

- `ScrollbarToc` 동작을 바꿀 때는 `packages/scrollbar-toc`의 코어 · DOM 계층을 고치고, 래퍼는 효과에서 컨트롤러를 만들고 정리하는 역할만 둡니다.
- `@sharpening/scrollbar-toc` 소스를 고친 뒤 쇼케이스가 새 동작을 쓰려면 `dist`를 다시 빌드합니다(`bun install`의 `prepare` 또는 `bun run --filter @sharpening/scrollbar-toc build`).
