# CI — Linux 한글 대체 글꼴 때문에 380 헤더 가로 스크롤 래퍼가 넘치던 문제

## 대상 파일

- `.github/workflows/ci.yml` (e2e 잡 `Install Korean fallback font` 단계)
- 실패한 단언: `apps/showcase/e2e/geometry/theme-bar.e2e.ts` (`가로 스크롤 래퍼가 넘치지 않고 세로 스크롤 트랩이 없다`의 `scrollWidth === clientWidth`). 단언은 바꾸지 않았습니다.

## 증상

- 커밋 `7560c24`의 CI e2e 잡에서 `ThemeBar 기하 불변식 mobile-380x812`의 `/`, `/examples`, `/examples/paas-console`, `/examples/ai-workbench`, `/examples/workspace-settings`, `/examples/media-studio`, `/examples/developer-portal`, `/examples/tech-blog` 8건이 `Expected: 300, Received: 306`으로 실패했습니다. 단독 재실행에서도 같아 결정적입니다. macOS 에서는 통과합니다.

## 재현

1. Linux 컨테이너(`mcr.microsoft.com/playwright:v1.65.2-noble`, Playwright 의존성 글꼴 그대로)에서 `bunx playwright test e2e/geometry/theme-bar.e2e.ts --grep "mobile-380x812.*가로 스크롤 래퍼"`를 실행하면 8건이 실패합니다.
2. 탐침으로 `380` 헤더를 재면 래퍼 `scrollWidth` `306`, `clientWidth` `300`이고, 브랜드 `144px`, `컴포넌트` 셀 `65px`, `페이지 예시` 트리거 `97.06px`(글자 `58.06px`)입니다. `CSS.getPlatformFontsForNode`가 한글 글꼴로 `WenQuanYi Zen Hei`를 보고합니다(`11px` 글자에서 한 글자 `11px`).

## 원인

- 실행 환경의 글꼴 전제입니다. `--sp-font-sans`(`'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif`) 중 웹폰트로 내려받는 글꼴이 없어 한글은 시스템 대체 글꼴로 그립니다.
- CI 러너에서 `playwright install --with-deps`가 설치하는 글꼴 중 한글을 덮는 것은 `WenQuanYi Zen Hei`(중국어 글꼴, 한글 폭 `1em`)와 `Unifont`뿐입니다(첫 CI 로그에서 `fonts-wqy-zenhei`를 새로 설치). 이 글꼴로는 헤더 내용이 `306.06px`가 됩니다.
- 같은 내용 폭은 macOS(`Apple SD Gothic Neo`, 기준 이미지에서 잰 값) `293px`, `Noto Sans CJK KR` `297.06px`라 둘 다 `300px` 래퍼 안에 들어갑니다. 한국어 글꼴이 있는 환경에서는 넘치지 않고, 넘치더라도 래퍼가 가로 스크롤하므로 제품 결함이 아닙니다.

## 해결

- CI e2e 잡의 `Install Playwright Chromium` 다음에 `Install Korean fallback font` 단계를 더했습니다. `fonts-noto-cjk`를 설치하고 `fonts-wqy-zenhei`를 지운 뒤 `fc-cache -f`를 실행합니다.
- `fonts-noto-cjk`를 설치만 하면 대체 글꼴이 `WenQuanYi Zen Hei` 그대로였습니다(진단 실측). 그래서 지우는 단계가 필요하고, 같은 단계가 `fc-match -f '%{family}' 'sans-serif:lang=ko'`가 `Noto Sans CJK KR`을 가리키는지 확인해 아니면 실패합니다. 글꼴 전제가 깨지면 8건의 기하 실패 대신 이 단계가 이유를 밝히며 실패합니다.
- Linux 컨테이너(`Noto Sans CJK KR`)에서 같은 엄격 단언 8건이 통과했고, 전체 2003건 실행에서 글꼴 변경으로 새로 실패한 테스트가 없었습니다. 실제 CI 러너(Ubuntu resolute, x86_64)에서 `Noto Sans CJK KR`이 선택되는지는 수정 뒤 첫 CI 실행에서 확인합니다.
- verify 잡의 소비자 검증 브라우저 단계는 글자 폭에 기대는 단언이 없어 글꼴 단계를 더하지 않았습니다.

## 적용 시점

- 글자 폭에 기대는 기하 단언(가로 넘침 `0`, 한 줄 유지 등)을 더하거나 헤더 문구 · 셀을 바꾸면 Linux CI 의 `Noto Sans CJK KR` 폭으로도 들어가는지 봅니다. 이 글꼴에서 `380` 헤더 여유는 약 `3px`입니다.
- CI 러너 이미지나 Playwright 버전을 올린 뒤 글꼴 단계가 실패하면, 대체 글꼴을 정하는 패키지 구성이 바뀌었는지 먼저 봅니다. 플랫폼과 무관하게 폭을 고정하려면 폰트 번들 결정이 필요합니다.
