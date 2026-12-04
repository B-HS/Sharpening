# 빌드 도구(Vite · TypeScript 7)와 E2E 러너(Flashwright) 전환 검토

## 배경

2026-12-04 사용자의 지시로 두 가지를 검토했습니다.

1. 쇼케이스 빌드를 Vite + TypeScript 7로 전환할지.
2. E2E 러너를 Flashwright(`https://github.com/xcodebeast/flashwright`)로 전환할지.

## 측정 방법

저장소를 커밋 `715ba60` 기준으로 저장소 밖 임시 디렉터리에 복제해 그 안에서만 도구를 바꿔 실행했습니다. 측정 중 같은 기기에서 다른 작업(쇼케이스 빌드)이 돌고 있어 E2E 소요 시간에는 잡음이 있습니다.

## 현재 구성

- 빌드: `next build --webpack`(Next.js `16.4.6`). 이전 세션의 샌드박스에서 Turbopack이 실행되지 않아 webpack으로 고정했던 것입니다(`docs/HANDOFF.md`).
- 타입체크: TypeScript `5.9.3`.
- E2E: `@playwright/test` `1.65.2`(순정), 1560건.

## 측정 결과

### 빌드

| 구성                                     | 소요 시간 |
| ---------------------------------------- | --------- |
| `next build --webpack`(현재)             | `10.5초`  |
| `next build`(Turbopack, Next.js 16 기본) | `3.5초`   |

Turbopack 빌드로 전체 E2E를 돌리면 1560건 중 1550건이 통과하고 10건이 실패합니다. 실패는 모두 `/media-studio`의 라이트 테마(`neutral-light`, `warm-light`) 전체 페이지 스냅샷이며 이미지당 `3~8`픽셀 차이입니다.

### TypeScript 7

| 프로젝트          | TypeScript `5.9.3` | TypeScript `7.0.2`    |
| ----------------- | ------------------ | --------------------- |
| 루트(`scripts`)   | `0.4초`            | `0.1초`(타입 오류 14) |
| `packages/shadcn` | `1.1초`            | `0.3초`               |
| `packages/native` | `0.5초`            | `0.1초`(타입 오류 14) |
| 쇼케이스          | `0.5초`            | `0.5초`               |
| 쇼케이스 E2E      | `0.5초`            | `0.1초`               |
| 합계              | `3.0초`            | `1.1초`               |

TypeScript `7.0.2`를 설치하면 다음이 깨집니다.

- `import ts from 'typescript'`의 `createProgram`, `createSourceFile`이 `undefined`입니다. TypeScript 7.0은 기존 컴파일러 API를 싣지 않습니다.
- `bun run build:packages` 실패: 레지스트리 빌드(`scripts/build-registry.ts`)와 네이티브 빌드가 TypeScript AST(`scripts/lib/module-specifiers.ts`)를 씁니다.
- `bun test scripts`에서 2건 실패, 1건 오류.
- ESLint 실패: `typescript-eslint does not support TS 7.0`.
- 컴포넌트 문서 생성기(`scripts/build-component-docs.ts`)는 타입 체커 API로 props를 추출하므로 같은 영향을 받습니다.

### Flashwright

`@playwright/test@npm:flashwright-test`(`1.64.1-flashwright.13`)로 교체해 설정과 테스트를 그대로 실행했습니다. 브라우저는 기존 Chromium 리비전(`1255`)을 그대로 씁니다.

| 러너                                  | 결과                  | 소요 시간(빌드 포함) |
| ------------------------------------- | --------------------- | -------------------- |
| 순정 Playwright 1회차                 | 1560건 통과           | `129초`              |
| 순정 Playwright 2회차                 | 1560건 통과           | `147초`              |
| Flashwright 1회차(백그라운드 세션 끔) | 1560건 통과           | `147초`              |
| Flashwright 2회차(백그라운드 세션 끔) | 1559건 통과, 1건 실패 | `147초`              |
| Flashwright 3회차(백그라운드 세션 켬) | 1560건 통과           | `117초`              |
| Flashwright 4회차(백그라운드 세션 켬) | 1560건 통과           | `122초`              |

실패한 1건이 어떤 테스트였는지는 로그를 남기지 못해 확인하지 못했습니다.

## 결정

검토 결과를 보고한 뒤 사용자가 2026-12-04에 **순정 Playwright 유지 + Turbopack 빌드**로 확정했습니다.

1. **Vite + TypeScript 7로 전환하지 않습니다.**
    - 얻는 것은 빌드 약 `7초`와 타입체크 약 `2초`입니다.
    - TypeScript 7.0은 컴파일러 API가 없어 패키지 빌드, 단위 테스트, ESLint, 컴포넌트 문서 생성기가 깨집니다. 유지하려면 TypeScript 6을 함께 설치해 두 버전을 병행해야 하고, 7.1에서 나올 API는 기존과 달라 그때 스크립트를 다시 써야 합니다.
    - 쇼케이스는 Next.js App Router 앱이고 Server Component와 `'use client'` 경계 검증이 이 저장소의 핵심 불변식입니다(`AGENTS.md`). Vite로 가려면 Next.js를 버리거나, Next.js API를 Vite 위에 다시 구현한 `vinext`를 쓰거나, 아직 `0.x`인 `@vitejs/plugin-rsc`를 써야 합니다. `vinext`는 실행해 보지 못했습니다(실행 명령이 권한에서 거부됨).
2. **대신 빌드를 Turbopack으로 바꿉니다.** 스크립트 한 줄 변경으로 빌드가 `10.5초`에서 `3.5초`가 됩니다. 달라지는 스냅샷 10장은 진행 중인 사이트 구조 개편에서 전체 페이지 기준 이미지를 모두 다시 만들 때 함께 갱신하며, 갱신 전에 `3~8`픽셀 차이의 원인을 확인합니다. Turbopack이 실행되지 않는 환경을 위해 webpack 빌드 스크립트를 따로 남깁니다.
3. **TypeScript는 5.9를 유지합니다.** 7.1이 새 API와 함께 안정판으로 나오고 `typescript-eslint`가 지원하면 다시 검토합니다.
4. **Flashwright로 전환하지 않고 순정 Playwright를 유지합니다.**
    - 호환성 문제는 없었지만 이 저장소의 스위트에서는 속도 이득이 측정 잡음 범위 안이었습니다. 스위트 시간의 대부분이 대형 뷰포트의 전체 페이지 렌더링과 캡처에 쓰이기 때문으로 보입니다.
    - Flashwright는 만들어진 지 약 두 달 된 단일 관리자 포크이고 Playwright `1.64.1` 기준입니다(이 저장소는 `1.65.2`). 로컬 실행 시 백그라운드 세션 프로세스를 최대 5분간 남깁니다.

## 다시 검토할 조건

- TypeScript 7.1 안정판과 `typescript-eslint` 지원이 나올 때.
- E2E 스위트 시간이 크게 늘어 러너 최적화의 효과가 측정 잡음을 넘을 것으로 보일 때.
