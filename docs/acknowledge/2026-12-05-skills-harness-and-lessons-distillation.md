# Sharpening skills(디자인 하니스)와 교훈 정제

## 배경

사용자의 지시로 `docs/`를 마지막으로 검증한 뒤, `docs/`를 기준으로 AI 코딩 도구용 skills(디자인 하니스)를 만듭니다. 주 대상은 Claude Code, 보조는 OpenCode, 예비는 Gemini CLI 입니다. 기록 문서(`docs/bug`, `docs/feedback`, `docs/acknowledge`, `docs/quality-assurance`) 152개에서 교훈을 뽑아 규칙 문서에 없는 것을 정리했고, 그 과정에서 규칙과 코드가 어긋난 곳이 드러났습니다. 2026-12-05 사용자의 지시로 아래와 같이 정했습니다.

## 사용자 결정

1. skills 는 저장소의 `docs/` 경로를 직접 가리킵니다. 규칙 본문을 skill 폴더에 복사하지 않습니다. 다른 프로젝트에서 쓰기 위한 묶음 방식은 배포 논의에서 정합니다.
2. skills 는 4개로 나눕니다: `sharpening-design`(화면 · 컴포넌트 만들기), `sharpening-review`(규칙 대조 점검), `sharpening-extend`(새 컴포넌트 편입과 토큰 변경), `sharpening-verify`(완료 전 검증).
3. 네이티브 `SpBadge` `default` 변형의 `0` 표시 예외(`primary`로 채워진 배경 위의 숫자는 그 표면의 `foreground`를 유지)를 상위 규칙으로 확정합니다(`docs/ai/RULES.md` 2절에 적힌 대로).
4. 규칙 문서에 아직 없는 교훈은 새 문서 `docs/ai/PITFALLS.md` 하나에 모읍니다. 기존 규칙 문서에 나눠 넣지 않습니다.
5. 카드 목록 격자는 `flex-1`로 늘려 화면 높이를 채우지 않습니다. 구역 격자의 `flex-1` 수직 채움은 유지합니다.
6. `font-mono` 허용 목록(`docs/ai/RULES.md` 2절)을 지금 코드가 쓰는 범위에 맞춰 넓힙니다. 코드는 바꾸지 않습니다.

## 메인 세션 결정

- 실제 파일은 `.claude/skills/<이름>/SKILL.md`에 둡니다. Claude Code 와 OpenCode 가 이 경로를 읽습니다. Gemini CLI 가 읽는 `.agents/skills`는 `.claude/skills`로 가는 심볼릭 링크입니다.
- `SKILL.md` frontmatter 는 세 도구가 공통으로 읽는 `name`과 `description`만 씁니다. 본문에는 특정 도구 전용 문법을 쓰지 않습니다. 본문은 한국어입니다.
- `CLAUDE.md`는 `@AGENTS.md`로 `AGENTS.md`를 불러옵니다(Claude Code 는 `CLAUDE.md`가 있으면 `AGENTS.md`를 자동으로 읽지 않음). `GEMINI.md`는 `@./AGENTS.md` 한 줄입니다(Gemini CLI 의 기본 컨텍스트 파일은 `GEMINI.md`).
- `Tooltip`의 `TooltipProvider` · `Tooltip` · `TooltipTrigger`에는 `data-slot`을 두지 않는 지금 코드를 유지합니다. `Button`은 `data-slot` 뒤에 props 를 펼치므로, `asChild` 트리거에 슬롯을 주면 감싼 `Button`의 `data-slot='button'`을 덮어씁니다.
- skill 의 경계는 고치는 위치로 나눕니다. `packages` 아래 소스를 고치는 요청(새 컴포넌트, 기존 컴포넌트의 결함 · 변형 · 모양, 토큰, 컴포넌트 문서)은 `sharpening-extend`에서 시작하고 모양을 정할 때 `sharpening-design`을 함께 씁니다. 고쳐 달라는 말 없이 화면이 어긋나 보인다는 제보는 `sharpening-review`가 원인을 확인합니다.
- 카드 목록 격자 결정(사용자 결정 5번)과 달랐던 `/components` 개요의 카드 격자는 코드를 고쳐 규칙에 맞췄습니다(`docs/bug/2026-12-05-components-overview-cards-stretch-on-uhd.md`).
- 함정 목록과 다른 현행 코드 4건은 고치지 않고 `docs/quality-assurance/2026-12-05-pitfalls-code-gaps.md`에 적었습니다.
- 교훈 정제에서 만든 기계 검사 후보(정적 검사 · E2E)는 구현하지 않고 목록으로만 둡니다.

## 미결

- OpenCode 는 환경 변수 `OPENCODE_DISABLE_PROJECT_CONFIG=1`이 있으면 프로젝트의 skills 를 읽지 않습니다. 사용자 전역 설정이라 저장소에서 다루지 않습니다.
- Gemini CLI 는 설치돼 있지 않아 공식 문서와 소스(v0.72.0) 기준으로만 연결했습니다. 실제 인식은 확인하지 못했습니다.
- 다른 프로젝트에서 skills 를 쓰는 방법(묶음, 배포 경로)은 배포 논의에서 정합니다.

## 적용 시점

- 규칙을 바꿀 때는 `docs/`의 정본을 고칩니다. skills 에는 절차와 읽을 문서의 위치만 둡니다.
- 버그 · 피드백 기록에서 다른 화면이나 컴포넌트에도 적용할 교훈이 나오면 `docs/ai/PITFALLS.md`에 더합니다. 규칙 문서로 올린 교훈은 `PITFALLS.md`에서 지웁니다.
