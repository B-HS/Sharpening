# Linux CI 의 한국어 글꼴 전제

## 배경

첫 CI 실행(커밋 `7560c24`, GitHub Actions `ubuntu-latest`)에서 `e2e/geometry/theme-bar.e2e.ts` 의 380 폭 헤더 가로 넘침 단언 8건이 실패했습니다(기대 `scrollWidth` 300, 실제 306).

- 원인: `--sp-font-sans` 목록(Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif)에는 웹폰트로 불러오는 글꼴이 없습니다. 그래서 CI 러너에서는 `playwright install --with-deps` 가 설치하는 WenQuanYi Zen Hei(한글 폭 1em)가 한글을 그렸습니다.
- 380 폭 헤더의 내용 폭: macOS(Apple SD Gothic Neo) 293px, Noto Sans CJK KR 297.06px, WenQuanYi Zen Hei 306.06px. 래퍼 폭은 300px 입니다(Docker Linux 재현으로 측정).

## 결정

2026-12-05 사용자의 지시로 다음과 같이 정했습니다.

- 글꼴(Pretendard 등)을 패키지나 쇼케이스에 번들하지 않습니다.
- Linux CI 의 E2E 잡은 한국어 글꼴(`fonts-noto-cjk`)을 설치하고 `fonts-wqy-zenhei` 를 지운 환경에서 레이아웃 단언을 실행합니다. 단언은 바꾸지 않습니다.
- Noto Sans CJK KR 에서 380 헤더의 남는 폭이 약 3px 인 것은 허용합니다.

## 적용 시점

- 헤더 문구나 셀 폭을 바꿀 때 380 폭에서 Linux(Noto Sans CJK KR) 기준 남는 폭이 줄어드는지 확인합니다. 넘치면 CI 의 `theme-bar` 단언이 실패합니다.
