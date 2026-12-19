# E2E — `modal-layout-stability` 스펙이 macOS 스크롤 막대 표시 방식에 따라 전부 실패하던 문제

## 대상 파일

- 수정: `apps/showcase/e2e/interaction/modal-layout-stability.e2e.ts`(실행 인자 `--disable-features=OverlayScrollbar` 추가)
- 문서: `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7절

## 증상

2026-12-19 에 같은 장비, 같은 소스에서 `bun run test:e2e`를 두 번 실행했습니다. 앞 실행은 2676건이 모두 통과했고, 약 25분 뒤의 실행은 `interaction/modal-layout-stability.e2e.ts` 46건이 모두 아래 단언에서 실패했습니다(나머지 2630건 통과).

```
expect(closedGutter.nativeScrollbarWidth).toBeGreaterThan(0)
Expected: > 0
Received:   0
```

## 재현

- 덮어쓰기 스크롤 막대가 선택된 macOS(스크롤 막대 표시 설정이 자동이고 `defaults read -g AppleShowScrollBars`가 값이 없는 상태)에서 `bunx playwright test interaction/modal-layout-stability.e2e.ts`를 실행합니다.
- 실패한 시점에 이번 작업의 변경을 `git stash`로 걷어낸 소스로 실행해도 46건이 같은 단언에서 실패했습니다.
- Playwright 의 Chromium 헤드리스 셸을 `ignoreDefaultArgs: ['--hide-scrollbars']`로 띄워 `overflow: scroll` 상자의 `offsetWidth - clientWidth`를 재면 그 시점에 `0`이었습니다.

## 원인

이 스펙은 스크롤바가 자리를 차지하는 브라우저에서 모달을 열어도 문서가 밀리지 않는지를 봅니다. 그래서 `--hide-scrollbars`만 빼고 네이티브 스크롤바 폭이 `0`보다 크다는 전제를 먼저 단언합니다. macOS 의 Chromium 은 스크롤 막대 방식을 OS 에서 가져오므로, OS 가 덮어쓰기 스크롤 막대를 쓰는 동안에는 폭이 `0`이 되어 전제가 깨집니다. 테스트 대상(모달 잠금)의 결함이 아니라 실행 환경에 기대는 전제였습니다.

두 실행 사이에 OS 의 방식이 바뀐 까닭은 확인하지 못했습니다. 실패한 시점에 연결된 포인터 장치는 내장 트랙패드뿐이었습니다(`hidutil list`). macOS 는 자동 설정에서 포인터 장치에 따라 방식을 고르지만, 앞 실행 때의 장치 구성은 기록이 없습니다.

## 해결

스펙의 실행 옵션에 Chromium 인자 `--disable-features=OverlayScrollbar`를 더했습니다. 같은 시점에 인자별로 잰 네이티브 스크롤바 폭입니다.

| 실행 인자                                    | 폭   |
| -------------------------------------------- | ---- |
| 없음                                         | `0`  |
| `--disable-features=OverlayScrollbar`        | `15` |
| `--disable-blink-features=OverlayScrollbars` | `0`  |

- 인자를 넣은 뒤 같은 환경에서 `bun run test:e2e` 2676건이 통과했습니다.
- 단언과 허용 오차는 바꾸지 않았습니다.

## 고치지 않은 곳

- 다른 스펙은 `--hide-scrollbars` 기본값으로 실행돼 스크롤바 폭에 기대지 않습니다.
- Linux CI 는 덮어쓰기 스크롤 막대를 쓰지 않아 인자가 있어도 폭이 같을 것으로 보이지만, 이 인자를 넣은 Linux 실행 결과는 CI 로 확인합니다.
