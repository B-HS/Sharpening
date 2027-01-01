---
name: sharpening-extend
description: Sharpening 디자인 시스템 자체를 바꾸는 절차를 안내하며 packages/shadcn · css · native · scrollbar-toc 소스를 고치는 요청의 시작점입니다. 새 컴포넌트 추가(shadcn/ui 편입은 docs/ai/EXTENDING-SHADCN.md)와 기존 컴포넌트 수정, tokens/*.json 토큰 값 변경, 컴포넌트 문서, tokens:build · components:build 생성물, peer 의존성을 다룹니다. 컴포넌트를 추가해 달라거나 Button 같은 패키지 컴포넌트의 버그 · 변형 · size · 모양을 고쳐 달라거나 색 · 반경 같은 토큰 값을 바꿔 달라는 요청에 씁니다. 모양을 정할 때는 sharpening-design 을 함께 쓰고, apps/showcase 화면 만들기는 sharpening-design, 규칙 대조 점검은 sharpening-review, 완료 전 검증은 sharpening-verify 가 맡습니다.
---

# sharpening-extend

디자인 시스템 자체(패키지 컴포넌트, 토큰, 컴포넌트 문서)를 바꿀 때 무엇을 읽고 어떤 순서로 결정 · 실행 · 확인하는지를 정한 절차입니다.

## 1. 적용 범위와 전제

- 규칙의 정본은 `docs/`입니다. 이 문서는 읽을 곳과 순서만 정합니다.
- 이 문서에 적힌 요약이나 예가 정본과 다르면 정본을 따릅니다.
- 경로는 모두 저장소 루트 기준입니다.
- `AGENTS.md`의 디자인 핵심 불변식은 이 문서에 다시 적지 않습니다. `AGENTS.md`가 대화에 로드돼 있지 않으면 먼저 읽습니다.
- 이번 대화에서 이미 읽은 문서는 다시 읽지 않습니다.
- 대상은 네 가지입니다. 패키지에 새 컴포넌트 추가(3절), 기존 패키지 컴포넌트 수정(4절), 토큰 값 추가 · 변경(5절), 컴포넌트 문서 · 데모 추가와 생성물 갱신(6절)입니다.
- 패키지 컴포넌트는 `packages/shadcn`, `packages/css`, `packages/native`, `packages/scrollbar-toc`의 소스를 말합니다. 이 소스를 고치는 요청(결함 수정, props · 변형 추가, 모양 수정)은 이 절차에서 시작합니다.
- 모양을 정하는 단계에서는 `sharpening-design`의 '읽기' · '결정' · '만들기' 절을 함께 따릅니다. 이 절차는 그 변경에 따르는 명세 확인, E2E 계약, 결함 기록, 문서 원천, 생성물, 패키지 경계를 맡습니다.
- 이미 있는 컴포넌트로 화면(`apps/showcase/src`의 `app` · `widgets` · `features`)을 만드는 일은 `sharpening-design`이 맡습니다.
- 이미 쓴 코드를 규칙에 대조하는 일은 `sharpening-review`가 맡습니다.
- 검증 게이트 실행과 실패 진단은 `sharpening-verify`가 맡습니다.
- 다른 skill 로 넘긴다는 말은 그 skill 의 절차를 이어서 따른다는 뜻입니다. 도구가 skill 을 이름으로 불러오지 못하면 `.claude/skills/<이름>/SKILL.md`를 읽습니다.

## 2. 시작하기 전에

1. `docs/PROCESS.md`에서 진행 중인 작업과 겹치는지 확인합니다.
2. `docs/ai/HARNESS-CONTRACT.md` 1절의 3번(Build)과 4번(Verify)을 읽습니다.
3. `docs/ai/PITFALLS.md`의 2절(패키지 컴포넌트를 더하거나 고칠 때), 4절(작업 절차), 5절(결정 대기 · 알려진 한계)을 읽습니다.
4. 바꾸려는 곳이 결정 대기 영역인지 아래 문서에서 확인합니다.
    - `docs/ai/RULES.md` 4절의 '결정 대기(바꾸지 않음)' 항목과 두께 예외 항목
    - `docs/ai/PITFALLS.md` 5절
    - `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절
    - `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절
    - `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`의 미결 절
5. 결정 대기 영역이면 바꾸지 않고 사용자에게 묻습니다.
6. 작업 종류에 맞는 절(3절 ~ 6절)로 갑니다. 여러 종류가 섞이면 해당하는 절을 모두 따릅니다.

## 3. 패키지에 새 컴포넌트 추가

`docs/ai/EXTENDING-SHADCN.md`는 shadcn/ui 업스트림에 원본이 있는 컴포넌트를 편입하는 절차입니다.

1. `docs/ai/EXTENDING-SHADCN.md`를 처음부터 끝까지 읽습니다.
2. 업스트림에 원본이 있는지 같은 문서의 '`packages/shadcn/components.json`의 역할과 CLI 사용법' 절이 허용하는 방법으로 확인합니다. 원본도 그 방법으로만 가져옵니다.
3. 원본이 없으면 진행하지 않고 사용자에게 묻습니다. 업스트림에 원본이 없는 컴포넌트를 어느 단계부터 시작할지는 문서에 정해져 있지 않습니다.
4. 같은 문서의 '10단계 자동 변환 절차'를 1단계부터 순서대로 따릅니다. 단계를 건너뛰지 않습니다.
5. 단계를 마칠 때마다 그 단계의 항목을 하나씩 대조합니다. 7단계와 10단계는 굵은 소제목마다 확인합니다.
6. 컴포넌트의 모양을 정할 때와 예시 화면에 배치할 때(10단계의 '실제 배치')는 `sharpening-design`의 '읽기' · '결정' · '만들기' 절을 함께 따릅니다. 확인과 검증은 이 문서 8절에서 한 번에 합니다.
7. 문서 원천과 생성물은 6절의 순서로 마무리합니다.

`docs/ai/EXTENDING-SHADCN.md`에 없어 따로 확인할 것입니다. 내용의 정본은 각 줄 끝의 위치입니다.

- **Radix 상태 값**: 프리미티브가 붙이는 상태 값마다 스타일이 있는지 확인합니다. 정본: `docs/ai/PITFALLS.md` 2절 ST-02.
- **`asChild`**: 선언했다면 실제로 `asChild`로 렌더링하는 사용처나 테스트를 둡니다. 정본: `docs/ai/PITFALLS.md` 2절 A-10.
- **E2E 등록 지점**: 예시 화면에 모달, 떠 있는 표면, 작은 아이콘 버튼, 같은 행 컨트롤 묶음을 더했으면 등록합니다. 등록되지 않은 대상은 스펙이 검증하지 않습니다. 정본: `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.5절, `docs/ai/PITFALLS.md` 3절 E-06.
- **새 무대 기준 이미지**: 새 컴포넌트의 데모 무대는 시각 회귀 대상에 자동으로 들어옵니다. 기준 이미지는 `sharpening-verify`의 시각 스냅샷 절차로 만듭니다. 정본: `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.5절.

## 4. 기존 패키지 컴포넌트 수정

1. `docs/components/CATALOG.md`에서 컴포넌트의 slug 와 쓰인 화면을 찾습니다.
2. 그 컴포넌트가 속한 카테고리 명세를 읽습니다. 명세는 아래 여섯 문서 중 하나입니다.
    - `docs/components/forms-and-actions.md`
    - `docs/components/layout-and-navigation.md`
    - `docs/components/data-display-and-typography.md`
    - `docs/components/overlays-and-feedback.md`
    - `docs/components/ai-and-observability.md`
    - `docs/components/editorial-and-scroll.md`
3. 컴포넌트 소스(`packages/shadcn/components/<slug>.tsx`), 내용 파일(`apps/showcase/src/entities/component-doc/content/<slug>.ts`), 데모 파일(`apps/showcase/src/features/component-demo/`의 `<slug>-demo.tsx` 또는 `<slug>-demo.client.tsx`)을 읽습니다.
4. `docs/ai/RULES.md` 9절을 읽고, 바꾸려는 `data-slot` · 상태 속성 · 접근성 이름이 E2E 가 기대는 계약인지 확인합니다.
5. 계약을 바꿔야 하면 같은 절이 가리키는 E2E 지원 모듈과 스펙을 같은 변경에서 함께 고칩니다.
6. 2절 3번에서 읽은 함정 가운데 이번 수정에 해당하는 항목을 확인합니다.
7. 수정합니다. 모양이나 배치가 바뀌는 수정이면 이 단계에서 `sharpening-design`의 '읽기' · '결정' · '만들기' 절을 따릅니다.
8. 같은 결함을 만드는 클래스 조합을 `packages` 전체에서 검색하고, 같은 불변식을 가진 형제 컴포넌트를 같은 변경에서 맞춥니다(`docs/ai/PITFALLS.md` 4절 D-07).
9. 유틸리티를 지우거나 바꿨으면 재빌드한 화면에서 그 속성의 계산 스타일을 확인합니다(`docs/ai/PITFALLS.md` 4절 D-12).
10. props · 변형 · 동작 · 안내하는 클래스가 바뀌었으면 6절의 순서로 문서 원천을 함께 고칩니다. 안내 문구와 데모 코드는 같은 클래스로 맞춥니다(`docs/ai/PITFALLS.md` 4절 D-06).

결함 수정이면 아래 순서를 더합니다.

1. `docs/bug/`에서 같은 컴포넌트나 같은 증상의 기록을 찾아 읽습니다. 파일 이름은 `날짜-주제.md`입니다.
2. 결함을 재현하는 회귀 테스트를 더합니다. 데모에서 재현되는 결함은 `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts`에 단언을 더합니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.5절). 내부 모듈의 단위 테스트는 `packages/shadcn/tests/`에 있습니다.
3. 스펙을 쓸 때는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 1절의 스펙 작성 규칙을 따릅니다(`docs/ai/PITFALLS.md` 3절 E-05 · E-11).
4. 회귀 단언이 수정 전 빌드에서 실패하는지 확인합니다. 확인하지 못했으면 기록에 남깁니다(`docs/ai/PITFALLS.md` 3절 E-03).
5. `docs/bug/`에 증상 · 원인 · 해결을 기록합니다. 구성은 기존 기록을 따릅니다. 예는 `docs/bug/2026-12-05-hover-card-content-default-padding.md`입니다.
6. 고치지 않고 남긴 곳이 있으면 그 위치와 이유를 같은 기록에 적습니다(`docs/ai/PITFALLS.md` 4절 D-07).
7. 다른 화면이나 컴포넌트에도 적용할 교훈이면 `docs/ai/PITFALLS.md`에 더합니다(같은 문서의 머리말).

패키지별로 더 읽을 문서입니다.

- `packages/css`: `docs/ai/RULES.md` 4절의 포커스 표시 · CSS 계층 항목과 `docs/ai/PITFALLS.md` 2절 F-04 를 읽습니다. `.sp-*` 컨트롤의 포커스 표시는 E2E 가 덮지 않으므로 수정하면 직접 확인합니다.
- `packages/native`: `docs/adapters/react-native-expo.md` 6절(스타일 빌더와 일관성 테스트) · 7절(웹과 다른 결정)과 `docs/ai/PITFALLS.md` 2절 R-06 을 읽습니다.
- `ios`: `docs/ios/RULES.md`와 `docs/adapters/ios-swiftui.md` 5절(검증)을 읽습니다. 치수는 `tokens/ios.json`을 고치고 `bun run tokens:build`로 Swift 상수를 만듭니다.
- `packages/scrollbar-toc`: `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`, `docs/components/editorial-and-scroll.md`, `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md`를 읽습니다. 소스를 고친 뒤 쇼케이스가 새 동작을 쓰려면 `dist`를 다시 빌드해야 합니다(첫 문서의 '적용 시점' 절).

## 5. 토큰 값 추가 · 변경

1. `docs/foundations/design-tokens.md`에서 바꾸려는 토큰의 명세를 읽습니다.
2. 원본인 `tokens/*.json`만 고칩니다.
3. 명세에 적힌 값이 달라졌으면 `docs/foundations/design-tokens.md`도 같은 값으로 고칩니다. 이 명세는 생성 파일이 아니라서 생성 명령이 갱신하지 않습니다.
4. `bun run tokens:build`를 실행해 생성 파일을 다시 만듭니다.
5. `git status`로 생성 파일이 원본과 함께 바뀌었는지 확인합니다. CI `verify` 잡의 토큰 단계는 생성 결과가 커밋과 다르면 실패합니다(`.github/workflows/ci.yml`).
6. 원본과 생성 파일을 한 변경으로 묶습니다(`docs/ai/HARNESS-CONTRACT.md` 1절 4번).

토큰을 바꿀 때 지킬 것입니다.

- 생성 파일의 목록은 `docs/ai/HARNESS-CONTRACT.md` 1절 3번에 있습니다.
- 여러 에이전트가 같은 작업 트리에서 일하면 토큰 생성은 메인 세션만 실행합니다(`docs/ai/PITFALLS.md` 4절 D-11).
- 생성기(`scripts/build-tokens.ts`)의 출력 구조를 건드릴 때는 `docs/ai/PITFALLS.md` 2절 Q-03 을 읽습니다.
- 반경 토큰이나 `data-radius` 모드를 바꾸면 실패하는 E2E 범위는 `docs/ai/RULES.md` 9절 끝의 목록에 있습니다.

## 6. 컴포넌트 문서 · 데모와 생성물

1. 바꾼 파일이 어떤 생성 명령을 요구하는지 `docs/ai/HARNESS-CONTRACT.md` 1절 4번에서 확인합니다. 예를 들어 `docs/components/*.md`나 `CHANGELOG.md`만 고쳐도 컴포넌트 문서 생성물을 갱신해야 합니다.
2. 문서 원천(카테고리 명세, 카탈로그, 내용 파일, 데모 파일, 변경 이력)을 `docs/ai/EXTENDING-SHADCN.md` 10단계의 형식대로 고칩니다.
3. `bun run components:build -- --check`로 계약 위반을 먼저 봅니다. 이 명령은 생성물이 낡았는지는 보지 않습니다.
4. `bun run components:build`로 생성물을 갱신합니다. 새 컴포넌트를 편입하는 중이면 `bun run components:build -- --strict`를 씁니다.
5. 생성물이 최신인지는 `bun test scripts/build-component-docs.test.ts`로 확인합니다(`docs/ai/EXTENDING-SHADCN.md` 10단계의 '생성과 계약 확인').
6. 원천과 생성물을 한 변경으로 묶습니다.

함께 고칠 문서입니다. 형식의 정본은 `docs/ai/EXTENDING-SHADCN.md` 10단계입니다.

- `docs/components/CATALOG.md`: 컴포넌트를 더하거나 쓰인 예시 화면이 바뀌면 고칩니다. `시안 경로` 열에 쓸 수 있는 값은 `docs/components/CATALOG.md`의 머리말에 있습니다.
- 카테고리 명세(`docs/components/`의 해당 문서): props · 클래스 · 동작이 바뀌면 고칩니다. 컴포넌트를 더하면 `대상:` 줄과 제목의 수를 맞춥니다.
- `CHANGELOG.md`: `[Unreleased]`의 해당 분류(`### 추가`, `### 변경`, `### 제거`, `### 수정`)에 적습니다. 새 컴포넌트의 도입 항목 형식은 10단계 '변경 이력'에 있습니다. 기존 컴포넌트의 변경은 그 형식으로 쓰지 않습니다.
- `docs/llms.txt`: 새 문서를 만들면 문서 목록에 더합니다. 버그 기록은 일부만 싣는다고 `docs/llms.txt`가 밝힙니다.
- 컴포넌트 수가 바뀌면 수를 고정한 테스트 · 화면 문구 · 문서를 함께 올립니다. 대상 목록은 10단계 '고정된 컴포넌트 수'에 있습니다.
- 전역 배치 위치를 새로 더할 때 함께 고칠 곳은 `docs/ai/PITFALLS.md` 4절 D-01 에 있습니다.

## 7. 패키지 경계

- 패키지 소스의 import 경로와 새 npm import 의 등록 규칙은 `docs/ai/EXTENDING-SHADCN.md` 9단계에 있습니다. 기존 컴포넌트를 고칠 때도 같은 규칙을 따릅니다.
- 의존 라이브러리의 새 API 는 `peerDependencies` 하한 버전에도 있는지 확인합니다. 없을 때의 처리는 `docs/ai/PITFALLS.md` 2절 K-06 에 있습니다.
- peer 계약을 바꾸는 일(필수 peer 를 선택으로 바꾸기 등)은 사용자 결정 사안입니다. 근거는 `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`의 메인 세션 결정과 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절 1번입니다.
- 새 패키지나 새 소스 디렉터리를 더하면 검사 대상과 타입체크에 넣습니다(`docs/ai/PITFALLS.md` 2절 K-07).
- `packages/*` 소스나 빌드 스크립트를 바꿨으면 패키지 빌드와 소비자 검증이 필요합니다. 정본은 `docs/ai/HARNESS-CONTRACT.md` 1절 4번입니다.
- 소비자 검증이 무엇을 확인하는지는 `docs/adapters/nextjs-shadcn.md` 1-1절의 '패키지 방식 검증' 항목에 있습니다.
- peer 누락이 어떻게 가려지고 드러나는지는 `docs/bug/2026-12-04-consumer-fixture-masks-missing-peers.md`에 있습니다.
- 패키지 묶음과 릴리스는 이 절차의 범위가 아닙니다. `docs/llms.txt`의 '패키지 빌드 · tarball 설치 · 릴리스' 라우팅을 따릅니다.

## 8. 마무리

1. 바꾼 대상을 종류별로 정리합니다. 종류는 토큰 값, 컴포넌트 소스, 문서 원천, `packages/*` 소스나 빌드 스크립트, 화면 모양이나 상호작용입니다.
2. `sharpening-review`의 '기계 검사 먼저' · '규칙 대조' · '함정 대조' 절로 바꾼 파일을 스스로 점검합니다. 보고는 만들지 않고, 위반이 나오면 해당 절로 돌아가 고칩니다.
3. `sharpening-verify`로 넘겨 `docs/ai/HARNESS-CONTRACT.md` 1절 4번의 검증 게이트를 고르고 실행합니다.
4. 2파일 · 2스텝 이상인 작업이면 `docs/PROCESS.md`의 체크리스트를 갱신합니다.

## 9. 하지 않는 것

- 이 저장소 안에서 `shadcn add`를 실행하지 않습니다. 이유는 `docs/ai/EXTENDING-SHADCN.md`의 '`packages/shadcn/components.json`의 역할과 CLI 사용법' 절과 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 9절에 있습니다.
- 생성 파일을 손으로 고치지 않습니다. 토큰 생성 파일과 컴포넌트 문서 생성물의 목록과 생성 명령은 `docs/ai/HARNESS-CONTRACT.md` 1절 3번에 있습니다.
- 결정 대기 영역을 임의로 바꾸지 않습니다. 목록의 위치는 2절 4번에 있습니다.
- E2E 가 기대는 속성과 접근성 이름을 지우지 않습니다. E2E 전용 `data-*` 속성을 앱에 늘리지도 않습니다(`docs/ai/RULES.md` 9절).
- 검사를 통과시키려고 단언, 허용 오차, 기준 이미지를 바꾸지 않습니다. 실패는 `sharpening-verify`의 절차로 다룹니다.
- 규칙이 바뀌는 변경이면 `docs/`의 정본을 고칩니다. skill 문서에 규칙을 옮겨 적지 않습니다(`docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md`의 적용 시점 절).
- 여러 에이전트가 같은 작업 트리에서 일하면 `docs/ai/PITFALLS.md` 4절 D-11 의 파일 소유권과 빌드 · Playwright 동시 실행 제한을 따릅니다.
