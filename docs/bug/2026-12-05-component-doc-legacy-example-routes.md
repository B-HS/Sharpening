# 컴포넌트 문서 — 예전 예시 경로가 남고, 카탈로그 파서가 새 경로를 조용히 버리던 문제

## 대상 파일

- 내용 파일 9개: `apps/showcase/src/entities/component-doc/content/{accordion,aspect-ratio,collapsible,log-feed,log-info-list,menubar,navigation-menu,resizable,user-card}.ts`
- `docs/components/CATALOG.md` (`시안 경로` 열 79행, 열 설명 문단)
- `apps/showcase/src/features/ai-workbench/agent-session-panel.client.tsx` (프롬프트 입력 `placeholder`)
- `scripts/build-component-docs.ts` (`parseCatalogUsage`, `checkContentExampleRoutes`, 위반 코드 `legacy-example-route`)
- 회귀 테스트: `scripts/build-component-docs.test.ts`

## 증상

- 페이지 예시는 `/examples/<id>`로 옮겨졌고 예전 경로 `/<id>`는 `apps/showcase/next.config.ts`의 영구 리디렉션으로만 남았습니다. 그런데 내용 파일 9개가 `/ai-workbench`, `/developer-portal`, `/media-studio`, `/tech-blog`를 그대로 적어 문서 페이지에 예전 경로가 보였습니다. AI 워크벤치의 프롬프트 예시 문구(`예: /workspace-settings 폼에 Zod 검증 추가`)도 같았습니다.
- `docs/components/CATALOG.md`의 `시안 경로` 열도 예전 경로였습니다. 이 열을 새 경로로 고치면 `parseCatalogUsage`가 `/examples/<id>`를 알아보지 못해 81종의 사용 정보가 모두 사라지는데, 어떤 검사도 실패하지 않았습니다. 오타(`/paas-consol`)도 같은 식으로 버려졌습니다.

## 재현

수정 전 생성기(`git show HEAD:scripts/build-component-docs.ts`)의 `parseCatalogUsage`를 스크래치에서 호출했습니다.

- `` `/paas-console`, `/developer-portal` `` -> 예시 2개
- `` `/examples/paas-console`, `/examples/developer-portal` `` -> 예시 0개
- `` `/paas-consol` `` -> 예시 0개, 오류 없음

## 원인

- 경로를 옮길 때 자유 문장(내용 파일, UI 문구)과 카탈로그를 함께 바꾸지 않았습니다.
- 파서는 인라인 코드에서 앞의 `/`만 떼고 예시 id 목록에 있는 값만 남겼습니다. 목록에 없는 값은 경고 없이 걸러졌습니다.

## 해결

- 내용 파일 9개, 프롬프트 예시 문구, 카탈로그 79행을 `/examples/<id>`로 바꿨습니다.
- `parseCatalogUsage`는 `/examples/<id>`(알려진 6종), 메인 `/`, 전역 표시(`apps/showcase/src/shared/providers`, `ThemeBar`)만 받고, 그 밖의 인라인 코드가 있으면 허용 값을 적은 오류로 생성을 멈춥니다. 예전 경로 `/<id>`도 거부합니다.
- 내용 계약에 `legacy-example-route`를 더했습니다. 내용 파일 문장(요약, 설명, 사용 지침, 접근성, prop 설명)의 인라인 코드가 `/<예시 id>`(뒤에 `/`, `#`, `?`, 공백이 오는 경우 포함)이면 위반이고, 기본 생성도 막습니다.
- 카탈로그를 새 경로로 바꾼 뒤 생성한 81종의 `usage.examples`와 `isUsedGlobally`가 수정 전 생성 데이터와 같음을 스크래치 비교로 확인했습니다. 버전 이력도 81종 모두 같습니다.

## 남은 범위

- 통합 단계에서 `docs/ai/RULES.md`(3곳), `docs/components/{ai-and-observability,editorial-and-scroll,layout-and-navigation}.md`(5곳), `apps/showcase/e2e/support/interaction.ts` JSDoc(3곳)을 `/examples/<id>`로 고쳤습니다.
- 아직 예전 경로가 남은 현행 문서: `docs/ai/DECISION-MATRIX.md`, `docs/patterns/SHOWCASE-BLUEPRINTS.md`, `docs/patterns/layouts-and-states.md`, `docs/HANDOFF.md`, `docs/llms.txt`. `docs/bug`, `docs/acknowledge`, `docs/feedback`, `CHANGELOG.md`의 릴리스 항목은 당시 상태의 기록이라 바꾸지 않습니다.

## 적용 시점

- 예시 경로를 문서 · 내용 파일 · UI 문구에 적을 때는 `/examples/<id>`로 적습니다. 경로 체계를 다시 바꾸면 카탈로그 파서의 허용 값과 `LEGACY_EXAMPLE_ROUTE_PATTERN`을 함께 바꿉니다.
