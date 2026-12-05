# 신규 컴포넌트 편입 안내 — 지운 COMPONENT_COVERAGE를 가리키고 문서 생성 절차가 빠졌던 문제

## 대상 파일

- `docs/ai/EXTENDING-SHADCN.md` 10단계

## 증상

10단계가 `apps/showcase/src/entities/showcase/showcase.constant.ts`의 `COMPONENT_COVERAGE`에 새 컴포넌트를 더하라고 안내했는데, 이 배열은 사이트 개편 때 지워졌습니다. 컴포넌트 문서 파이프라인(내용 파일, 데모 파일, `bun run components:build`, `--check` · `--strict`, 생성물)은 안내에 없었습니다. 안내대로 82번째 컴포넌트를 더하면 없는 배열을 찾게 되고, 내용 · 데모 파일 없이도 기본 생성이 통과해 문서가 `준비 중`으로 배포됩니다.

## 원인

사이트 개편(커밋 `0f84911`) 때 안내 문서를 함께 고치지 않았습니다.

## 해결

10단계를 지금 구조로 다시 썼습니다: 카테고리 명세의 `대상:` 줄과 수, `CATALOG.md` 행과 `시안 경로` 열 허용 값, 실제 배치와 `bun run verify`, 내용 파일 `content/<slug>.ts` 계약, 데모 파일 `<slug>-demo(.client).tsx` 계약(데모 제목은 `h3`부터), `CHANGELOG.md` 도입 항목 형식, `bun run components:build -- --check <slug>`와 `--strict`, 생성물 3개, 수를 고정한 테스트 4곳, E2E와 기준 이미지 갱신, 최종 게이트. 모든 경로와 명령은 저장소에서 확인했습니다.

## 남은 범위

- `docs/llms.txt`의 상황별 라우팅에 문서 생성 파이프라인 항목이 없습니다(메인 세션 전용 파일).

## 적용 시점

- 문서 생성기의 원천이나 계약을 바꾸면 이 10단계를 함께 고칩니다.
