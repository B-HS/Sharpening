# 소비자 검증 템플릿이 @sharpening/shadcn 의 peer 누락을 가리던 문제

## 대상 파일

- `fixtures/consumer-next/package.json` (`dependencies`)
- `scripts/consumer-smoke.test.ts` (`소비자 템플릿 계약` 의 peer 테스트)
- `docs/adapters/nextjs-shadcn.md` 1-1절 `패키지 방식 검증`

## 증상

- 템플릿이 `@sharpening/shadcn` 의 npm peer 7개(`class-variance-authority`, `clsx`, `lucide-react`, `radix-ui`, `scrollbar-toc`, `sonner`, `tailwind-merge`)를 자기 `dependencies` 로 미리 선언했습니다. 문서의 설치 절차에는 없는 설정입니다.
- tarball 의 `package.json` 에서 peer 를 지워도 `bun run test:consumer` 는 8단계 모두 통과했습니다. 문서대로 tarball 만 설치한 소비자는 같은 tarball 로 `next build` 에서 `Module not found: Can't resolve 'tailwind-merge'` 로 실패합니다.
- 단위 테스트가 템플릿이 이 peer 들을 쇼케이스 버전으로 선언하도록 강제하고 있어 결함을 오히려 고정했습니다.

## 재현

1. 저장소 tarball 을 풀어 `package/package.json` 의 `peerDependencies` 에서 `tailwind-merge`, `clsx` 를 지우고 다시 묶습니다.
2. 수정 전 템플릿 복사본에 css, 변형 shadcn, native tarball 을 `bun add` 로 설치하면 `node_modules/tailwind-merge` 가 템플릿 선언으로 설치되어 `next build --webpack` 이 통과합니다.

## 원인

- 템플릿이 tarball 의 peer 를 직접 선언해, 설치 결과가 tarball 의 `peerDependencies` 선언과 무관해졌습니다. 같은 하니스가 `@sharpening/native` 의 `react-native` peer 는 자동 설치에 맡기고 있어 shadcn 쪽만 가려져 있었습니다.

## 해결

- 템플릿 `dependencies` 를 `next`, `react`, `react-dom` 만 남기고 나머지 peer 는 실제 소비자와 같이 `bun add <tarball>` 의 peer 자동 설치로 받습니다. 그래서 peer 버전은 쇼케이스 고정값이 아니라 peer 범위의 최신으로 풀립니다.
- 단위 테스트를 반대로 바꿨습니다. 세 패키지의 peer 중 `@sharpening/*` 와 `react` 를 뺀 것은 템플릿이 직접 선언하지 않아야 합니다.
- 수정 뒤 같은 변형 tarball 로는 `node_modules/tailwind-merge` 가 없고 `next build --webpack` 이 exit 1(`Module not found: Can't resolve 'tailwind-merge'`)로 끝납니다. 현재 tarball 로는 `bun run test:consumer` 가 통과합니다.
- 저장소 소스에서 peer 를 지우는 경우는 이보다 앞에서 막힙니다. `scripts/build-registry.ts` 가 pack 단계에서 `Package tailwind-merge is imported by a component but missing from peerDependencies` 로 실패합니다. 템플릿 수정은 이 검사를 거치지 않는 경로(tarball 을 다른 도구로 만들거나 검사 자체가 바뀐 경우)까지 소비자 관점에서 덮습니다.

## 적용 시점

- 소비자 템플릿에 의존성을 추가할 때: 패키지의 peer 이면 템플릿에 넣지 말고 패키지 `peerDependencies` 에 선언합니다.
