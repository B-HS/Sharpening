# 컴포넌트 문서 — 상단 헤더에 놓인 컴포넌트도 "전역 프로바이더에 배치"라고 안내하던 문제

## 대상 파일

- `scripts/build-component-docs.ts` (`parseCatalogUsage`, `GLOBAL_PLACEMENT_BY_CATALOG_MARKER`)
- `apps/showcase/src/entities/component-doc/component-doc.type.ts` (`ComponentDocGlobalPlacement`, `ComponentDocUsage.globalPlacements`)
- `apps/showcase/src/widgets/component-doc/component-doc-examples.tsx` (`GLOBAL_PLACEMENT_NOTE`)
- 회귀 테스트: `scripts/build-component-docs.test.ts`

## 증상

`/components/dropdown-menu`의 `쓰인 페이지 예시` 섹션이 "쇼케이스 전역 프로바이더(`shared/providers`)에 배치돼 모든 페이지에서 동작합니다."라고 안내했습니다. `DropdownMenu`는 `apps/showcase/src/shared/providers/app-providers.client.tsx`에 없고, 상단 헤더(`ThemeBar`)의 `features/theme-switcher/theme-switcher.client.tsx`와 `features/site-nav/site-nav.client.tsx`에서 씁니다. 나머지 전역 컴포넌트 3종(`toast`, `go-to-top`, `virtual-scroll`)은 실제로 프로바이더에 있어 이 페이지만 틀렸습니다.

## 재현

1. 수정 전 생성 데이터에서 `dropdown-menu`의 `usage.isUsedGlobally`가 `true`입니다(`docs/components/CATALOG.md` 29행의 `ThemeBar` 표시).
2. `ComponentDocExamples`는 `isUsedGlobally`가 참이면 배치 위치와 상관없이 같은 문구 하나를 그립니다.

## 원인

생성기가 카탈로그의 전역 표시 두 가지(`apps/showcase/src/shared/providers`, `ThemeBar`)를 불리언 하나(`isUsedGlobally`)로 접어 배치 위치를 잃었고, 위젯은 프로바이더 문구를 상수로 고정했습니다.

## 해결

- 생성기가 표시마다 배치 위치를 기록합니다: `apps/showcase/src/shared/providers` -> `providers`, `ThemeBar` -> `header`. 표시는 접두어가 아니라 정확히 같은 값만 인정합니다. 생성 데이터 `usage.globalPlacements`에 담고, `isUsedGlobally`는 `globalPlacements`가 비어 있지 않은지와 같습니다(전역 여부만 쓰는 E2E · 카테고리 목록 · 사용 매트릭스 호환).
- 위젯은 배치 위치마다 문구를 냅니다. 프로바이더: "쇼케이스 전역 프로바이더(`shared/providers`)에 배치돼 모든 페이지에서 동작합니다." 헤더: "쇼케이스 상단 헤더(`ThemeBar`)에 배치돼 모든 페이지에서 동작합니다."
- 단위 테스트가 실제 쇼케이스 import 와 대조합니다. `providers` 표시는 `shared/providers/app-providers.client.tsx`가, `header` 표시는 `widgets/theme-bar/theme-bar.tsx`와 그 파일이 import 하는 `@features/*` 모듈이 `@shared/ui/<slug>`를 import 해야 통과합니다.
- 생성 결과: `dropdown-menu:header`, `toast:providers`, `virtual-scroll:providers`, `go-to-top:providers`. 81종의 `usage.examples`와 `isUsedGlobally`는 수정 전과 같습니다.

## 적용 시점

- 새 전역 배치 위치가 생기면 카탈로그 표시와 `GLOBAL_PLACEMENT_BY_CATALOG_MARKER`, `GLOBAL_PLACEMENT_NOTE`, 단위 테스트의 진입 파일을 함께 더합니다.
