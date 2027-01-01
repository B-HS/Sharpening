---
name: sharpening-review
description: 화면 · 컴포넌트 코드를 Sharpening 디자인 시스템 규칙에 대조해 위반을 파일과 줄, 근거 문서와 절, 고치는 방법으로 보고합니다. 기계 검사, docs/ai 의 CHECKLIST.md · RULES.md 규칙 대조, PITFALLS.md 함정 대조, 이중 보더 · 행 높이 · 넘침 · 터치 영역 · RTL 처럼 화면을 재야 아는 항목 순으로 봅니다. diff, PR, 파일, apps/showcase 화면, shadcn 컴포넌트를 리뷰 · 점검해 달라는 요청과 고쳐 달라는 말 없이 화면이 어긋나 보이거나 이상하다는 제보의 원인 확인에 씁니다. 기본은 읽기 전용이고 요청이 있을 때만 고칩니다. 화면을 만들거나 고치는 일은 sharpening-design, 패키지 컴포넌트 · 토큰 변경은 sharpening-extend, 검증 게이트 실행과 실패 진단은 sharpening-verify 가 맡습니다.
---

# sharpening-review

화면 · 컴포넌트 코드가 Sharpening 규칙에 맞는지 대조해 위반을 보고하는 절차입니다.

## 1. 적용 범위와 전제

- 규칙의 정본은 `docs/`입니다. 이 문서는 대조할 곳과 순서만 정합니다.
- 이 문서에 적힌 예가 정본과 다르면 정본을 따릅니다.
- 기본은 읽기 전용입니다. 소스와 문서를 고치지 않고 보고만 합니다. 검사 실행, 빌드 산출물, 잰 뒤에 지우는 임시 파일은 읽기 전용을 어기지 않습니다.
- 고쳐 달라는 요청이 있을 때만 고칩니다(8절).
- `AGENTS.md`의 디자인 핵심 불변식은 이 문서에 다시 적지 않습니다. `AGENTS.md`가 대화에 로드돼 있지 않으면 먼저 읽습니다.
- 이번 대화에서 이미 읽은 문서는 다시 읽지 않습니다.
- 고쳐 달라는 말 없이 화면이 어긋나 보인다는 제보를 받으면 이 절차로 원인을 확인해 보고합니다.
- 화면을 새로 만들거나 고치는 일은 `sharpening-design`이 맡습니다.
- 패키지 컴포넌트를 더하거나 고치는 일과 토큰 변경은 `sharpening-extend`가 맡습니다.
- 검증 게이트 실행과 검사 실패 진단은 `sharpening-verify`가 맡습니다.
- 다른 skill 로 넘긴다는 말은 그 skill 의 절차를 이어서 따른다는 뜻입니다. 도구가 skill 을 이름으로 불러오지 못하면 `.claude/skills/<이름>/SKILL.md`를 읽습니다.

## 2. 범위 정하기와 읽기

1. 점검 대상을 정합니다. 대상은 작업 트리의 변경(`git status`와 `git diff`로 바뀐 파일을 확인), 커밋된 변경(브랜치 · PR), 지정된 파일 · 디렉터리, 화면(라우트), 제보된 증상 중 하나입니다. 대상이 분명하지 않으면 사용자에게 묻습니다.
2. 커밋된 변경이면 기준 브랜치와의 차이(`git diff <기준>...HEAD`)로 바뀐 파일을 확인합니다. 기준 브랜치를 알 수 없으면 사용자에게 묻습니다.
3. 대상이 화면이나 제보된 증상이면 그 라우트의 파일을 찾습니다. 쇼케이스는 `apps/showcase/src/app`의 `page.tsx`에서 시작해 `widgets`, `features`, 그 화면이 import 하는 `@shared/ui/*`(`packages/shadcn/components`) 순으로 따라갑니다.
4. `docs/ai/CHECKLIST.md`, `docs/ai/RULES.md`, `docs/ai/HARNESS-CONTRACT.md` 2절을 읽습니다.
5. 아래 표에서 대상에 해당하는 행의 문서를 읽습니다.
6. 제보된 증상이 대상이면 증상에 해당하는 규칙 절과 6절의 항목을 먼저 확인합니다. 원인이 규칙이 남겨 둔 예외나 결정 대기 영역이면 위반이 아니라는 점을 보고합니다(7절).

| 대상                                                                      | 더 읽을 문서와 절                                                                                                                                                           |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 쇼케이스 화면(`apps/showcase/src`)                                        | `docs/adapters/nextjs-shadcn.md` 2절 ~ 4절, `docs/ai/DECISION-MATRIX.md`, `docs/patterns/layouts-and-states.md`, 화면이 쓰는 컴포넌트의 `docs/components/` 카테고리 명세    |
| shadcn 컴포넌트(`packages/shadcn/components`, `packages/shadcn/internal`) | 그 컴포넌트가 속한 `docs/components/`의 카테고리 명세, `docs/ai/EXTENDING-SHADCN.md`의 10단계 절차 중 2 ~ 8단계, `docs/adapters/nextjs-shadcn.md` 3.5절                     |
| 순수 CSS(`packages/css`)                                                  | `docs/adapters/nuxt.md` 또는 `docs/adapters/svelte.md`의 방식 A, `docs/ai/RULES.md` 4절(포커스 표시, CSS 계층)                                                              |
| 네이티브(`packages/native`)                                               | `docs/adapters/react-native-expo.md` 2절 · 7절                                                                                                                              |
| iPhone(`ios`, SwiftUI 앱)                                                 | `docs/ios/RULES.md` 전체, 14절의 점검표                                                                                                                                     |
| 스크롤바 목차(`packages/scrollbar-toc`)                                   | `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`, `docs/components/editorial-and-scroll.md`, `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` |
| E2E 스펙(`apps/showcase/e2e`)                                             | `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 1절의 스펙 작성 규칙, `docs/ai/RULES.md` 9절                                                                 |

## 3. 기계 검사 먼저

1. 저장소 루트에서 `bun run verify`를 실행합니다. `scripts/verify-system.ts`가 파일을 읽기만 하고 위반 목록을 출력합니다.
2. 출력된 위반을 보고 목록에 먼저 넣습니다. 출력에는 줄 번호가 없으므로 줄은 그 파일에서 검색해 찾습니다.
3. 대상 파일이 검사 범위에 들어 있는지 `scripts/verify-system.ts`에서 확인합니다. 범위 밖 파일은 규칙과 달라도 걸리지 않습니다(`docs/ai/PITFALLS.md` 2절 K-07).
4. 위반이 없어도 4절부터 6절까지를 건너뛰지 않습니다.

이 검사는 소스의 문자열을 패턴에 대조합니다. 무엇을 어느 경로에서 보는지의 정본은 `scripts/verify-system.ts`입니다. 아래는 이 검사가 통과해도 알 수 없으므로 4절부터 6절에서 직접 봅니다.

- 화면에 그려진 결과(선 겹침, 높이, 넘침, 터치 영역, 쓰기 방향).
- 금지 패턴 목록에 없는 규칙.
- 특정 파일에만 거는 검사가 다루지 않는 새 화면과 새 컴포넌트.
- 검사 범위 밖의 파일.

`typecheck`, `lint`, `bun test`, 빌드, E2E 게이트 전체는 이 절차에서 실행하지 않고 `sharpening-verify`에 맡깁니다.

## 4. 규칙 대조

1. `docs/ai/CHECKLIST.md`의 1번부터 16번까지를 순서대로 대상 코드에 대조합니다. 17번과 18번은 검증 게이트라 `sharpening-verify` 범위입니다.
2. 위반마다 근거 절을 답니다. 체크리스트 번호와 근거 절은 아래처럼 대응합니다.

| `docs/ai/CHECKLIST.md` 항목 | 근거                                                          |
| --------------------------- | ------------------------------------------------------------- |
| 1                           | `docs/ai/RULES.md` 1절                                        |
| 2 · 5                       | `docs/ai/RULES.md` 2절                                        |
| 4                           | `docs/ai/RULES.md` 3절                                        |
| 3 · 6 · 7                   | `docs/ai/RULES.md` 4절(7번의 탭 말단 선은 5절)                |
| 8 · 9 · 10                  | `docs/ai/RULES.md` 5절                                        |
| 11                          | `docs/ai/RULES.md` 6절                                        |
| 12                          | `docs/ai/RULES.md` 7절, `docs/ai/HARNESS-CONTRACT.md` 1절 3번 |
| 13                          | `docs/ai/RULES.md` 7절, `docs/adapters/nextjs-shadcn.md` 3절  |
| 14                          | `docs/adapters/nextjs-shadcn.md` 3.5절                        |
| 15                          | `docs/ai/RULES.md` 8절                                        |
| 16                          | `docs/adapters/nextjs-shadcn.md` 4절                          |

3. `docs/ai/RULES.md`를 1절부터 9절까지 훑어 체크리스트에 없는 항목을 대조합니다. 아래가 그런 항목입니다.
    - 2절: 고정폭 글꼴의 쓰임새, 한글 줄바꿈
    - 4절: 가운데 정렬 방식, `position` 유틸리티, 쓰기 방향
    - 5절: 메뉴 행 높이, 해시 · 포커스 이동 위치
    - 6절: 격자 종류별 높이 처리, 고정 높이 바, 떠 있는 표면의 배치
    - 7절: 터치 영역, 접근성 이름, 모달 포커스 복귀
    - 9절: E2E 계약
4. `docs/ai/HARNESS-CONTRACT.md` 2절 표의 왼쪽 열과 같은 모양이 대상에 있는지 봅니다.
5. 컴포넌트를 명세대로 썼는지 `docs/components/`의 카테고리 명세에 대조합니다. 상황에 맞는 컴포넌트를 골랐는지는 `docs/ai/DECISION-MATRIX.md` 3절 · 4절에 대조합니다.

## 5. 함정 대조

1. `docs/ai/PITFALLS.md` 1절에서 대상에 해당하는 소절을 골라 항목마다 대조합니다.
2. 패키지 컴포넌트(`packages/shadcn`, `packages/css`, `packages/native`, `packages/scrollbar-toc`)를 건드린 변경이면 2절도 대조합니다.
3. E2E 스펙이나 단위 테스트를 건드린 변경이면 3절도 대조합니다.
4. 함정에 걸린 곳은 항목 ID 와 그 항목 끝의 근거 기록 경로를 근거로 답니다.
5. 함정 항목이 규칙 문서와 다르면 규칙 문서를 따릅니다(`docs/ai/PITFALLS.md` 머리말).

## 6. 코드만 읽어서는 알 수 없는 것

이중 보더, 같은 행 높이, 넘침과 잘림, 터치 영역, RTL 거울 배치, `380px`과 `3840px`의 모습은 그려진 결과를 재야 알 수 있습니다. 아래에서 'QA 문서'는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`입니다. 이 문서는 길므로 스펙 파일 이름으로 찾아 그 부분만 읽습니다.

1. 아래 표에서 확인할 항목의 스펙을 찾습니다.
2. 그 스펙이 대상 라우트 · 요소를 실제로 도는지 스펙 파일의 대상 목록에서 확인합니다. 공용 등록 목록을 도는 스펙도 있고 스펙 안에 적은 라우트만 도는 스펙도 있습니다. 등록 지점의 정본은 QA 문서 3.5절입니다.
3. 스펙이 대상을 돌지 않으면 그 항목은 스펙이 재지 않은 것입니다. 5번으로 갑니다.
4. 스펙이 대상을 돌고 실행할 수 있으면 해당 스펙만 실행합니다. 명령과 포트 `3288` 서버의 재사용 조건은 QA 문서 2절에 있습니다. 재사용 중인 서버는 소스 변경을 반영하지 않으므로 점검할 코드로 빌드한 서버인지 먼저 확인합니다. 다른 에이전트가 같은 작업 트리에서 빌드나 Playwright 를 돌리고 있으면 실행하지 않습니다(`docs/ai/PITFALLS.md` 4절 D-11).
5. 스펙이 재지 않는 항목은 화면을 띄워 직접 잽니다. 화면을 띄우는 명령은 QA 문서 2절을 따릅니다. 브라우저를 다루는 도구가 있으면 그것으로 재고, 없으면 임시 Playwright 스크립트로 잽니다. 재는 방법은 표의 스펙이 부르는 지원 함수(`apps/showcase/e2e/support/`)의 구현을 따릅니다. 임시로 만든 파일은 잰 뒤에 지웁니다.
6. 직접 재기 전에 `docs/ai/PITFALLS.md` 3절의 '단언 작성'과 '측정 방법'을 읽습니다. 문서 가로 넘침이 `0`이어도 `overflow-hidden` 안의 잘림은 남을 수 있습니다(E-01). 닫혀 있던 표면은 연 상태로 잽니다(E-21). 스냅샷 통과는 결함이 없다는 뜻이 아닙니다(E-02).
7. 잴 수 없었거나 재지 않은 항목은 통과로 적지 않고 '확인하지 못한 것'으로 따로 보고합니다.

| 확인할 것                          | 기존 스펙                                                                                                                                                                                                             | QA 문서의 절  |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 이중 보더 · 선 두께                | `apps/showcase/e2e/geometry/landing-pages.e2e.ts`, `apps/showcase/e2e/geometry/go-to-top-rail.e2e.ts`, `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`, `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`      | 3.2절         |
| 같은 행 높이 · 바 정합             | `apps/showcase/e2e/geometry/control-row-height.e2e.ts`, `apps/showcase/e2e/geometry/sidebar-sub-bar.e2e.ts`                                                                                                           | 3.2절         |
| 넘침과 잘림                        | `apps/showcase/e2e/geometry/document-scroll.e2e.ts`, `apps/showcase/e2e/geometry/bar-label-line.e2e.ts`, `apps/showcase/e2e/geometry/hangul-line-break.e2e.ts`, `apps/showcase/e2e/geometry/sidebar-collapsed.e2e.ts` | 3.2절         |
| 카드 행이 늘어나지 않음            | `docs/ai/RULES.md` 6절의 '검증' 줄이 가리키는 스펙(`apps/showcase/e2e/geometry/landing-pages.e2e.ts`, `apps/showcase/e2e/geometry/component-doc-layout.e2e.ts`)                                                       | 3.2절 · 3.7절 |
| 터치 영역                          | `apps/showcase/e2e/interaction/touch-viewport.e2e.ts`                                                                                                                                                                 | 3.4절         |
| RTL 거울 배치                      | `apps/showcase/e2e/geometry/rtl-logical-direction.e2e.ts`                                                                                                                                                             | 3.2절         |
| 포커스 표시 한 줄                  | `apps/showcase/e2e/geometry/focus-indicator.e2e.ts`                                                                                                                                                                   | 3.2절         |
| 떠 있는 표면의 배치 · 선 · 행 높이 | `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`, `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`                                                                                                             | 3.2절 · 3.6절 |

`380px`과 `3840px`을 포함해 스펙이 도는 뷰포트의 정의는 `apps/showcase/e2e/support/constants.ts`에 있습니다(QA 문서 1절).

E2E 가 덮지 않는 범위는 QA 문서 8절과 `docs/quality-assurance/2026-12-05-rtl-logical-direction-test-debt.md` 2절에 있습니다. 그 범위에 든 대상은 직접 재지 않았다면 확인하지 못한 것으로 보고합니다.

## 7. 보고 형식

아래 세 묶음으로 나눠 보고합니다. 묶음을 섞지 않습니다.

1. 위반: 항목마다 파일과 줄, 무엇이 어긋나는지, 근거 문서와 절(함정이면 항목 ID), 고치는 방법을 적습니다.
2. 확인하지 못한 것: 항목마다 무엇을 확인하지 못했는지, 이유, 확인하는 데 필요한 것을 적습니다.
3. 규칙에는 없지만 의심되는 것: 근거 문서가 없다는 점을 밝히고 왜 의심하는지 적습니다.

아래는 위반으로 보고하지 않습니다.

- 결정 대기 영역: `docs/ai/RULES.md` 4절의 '결정 대기(바꾸지 않음)' 항목과 두께 예외 항목의 정책 미결 부분, `docs/ai/PITFALLS.md` 5절.
- 문서가 '정해지지 않았습니다'나 미결로 적어 둔 범위. 필요하면 세 번째 묶음에 미결이라는 점과 함께 적습니다.
- 규칙이 이름을 들어 남겨 둔 예외. `docs/ai/RULES.md` 4절의 물리 방향을 남기는 곳과 5절의 `TabsTrigger` 말단 선이 그 예입니다.
- 생성 파일 안의 내용. 원천 파일의 위반으로 보고하고 생성 명령을 가리킵니다(`docs/ai/HARNESS-CONTRACT.md` 1절 3번).

## 8. 고쳐 달라는 요청이 있을 때

1. 7절의 보고를 먼저 만듭니다.
2. 쇼케이스 화면의 위반은 `sharpening-design`의 '만들기' 절과 '하지 않는 것' 절을 따라 고칩니다.
3. 패키지 컴포넌트의 소스를 고쳐야 하는 위반은 `sharpening-extend`의 '기존 패키지 컴포넌트 수정' 절을 따라 고칩니다. 그 절에 E2E 계약, 결함 기록, 문서 원천, 생성물 갱신 순서가 있습니다.
4. 같은 결함을 만드는 클래스 조합을 `packages` 전체에서 검색해 함께 고칩니다(`docs/ai/PITFALLS.md` 4절 D-07).
5. 3절부터 6절까지 다시 점검하고 남은 항목을 다시 보고합니다.
6. 완료 전 검증은 `sharpening-verify`로 넘깁니다.

## 9. 하지 않는 것

- 요청 없이 소스와 문서를 고치지 않습니다.
- 실행하지 않은 검사나 재지 않은 항목을 통과했다고 쓰지 않습니다(`docs/ai/PITFALLS.md` 3절 E-14).
- 기하 단언 실패를 허용 오차나 건너뛰기로 감추라고 제안하지 않습니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 6절).
- 결정 대기 영역을 고치라고 제안하지 않습니다(`docs/ai/RULES.md` 4절, `docs/ai/PITFALLS.md` 5절).
- 생성 파일을 손으로 고치라고 제안하지 않습니다(`docs/ai/HARNESS-CONTRACT.md` 1절 3번).
