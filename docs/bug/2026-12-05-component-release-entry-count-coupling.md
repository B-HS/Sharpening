# 컴포넌트 문서 — 컴포넌트가 하나 늘면 81종 모두의 최초 릴리스 연결이 사라지던 문제

## 대상 파일

- `scripts/build-component-docs.ts` (`findComponentIntroduction`, `linkComponentHistory`, `COMPONENT_ANNOUNCEMENT_PATTERN`)
- `docs/ai/EXTENDING-SHADCN.md` 10단계(변경 이력 도입 항목 형식)
- 회귀 테스트: `scripts/build-component-docs.test.ts`

## 증상

생성기는 `CHANGELOG.md`의 릴리스 `추가` 항목 가운데 `` `@sharpening/shadcn` 컴포넌트 N종 ``의 N이 레지스트리 컴포넌트 수와 같은 항목만 최초 릴리스로 연결했습니다. 82번째 컴포넌트를 레지스트리에 더하면 이 항목을 찾지 못해 기존 81종 문서의 버전 이력에서 `0.1.0` 도입 항목이 빠지고 머리의 `SINCE`가 `Unreleased / 릴리스 전`으로 바뀝니다. 테스트를 통과시키려고 `82종` 항목을 새로 적으면 81종이 모두 새 버전에 도입된 것으로 잘못 표시됩니다.

## 재현

수정 전 생성기의 `findComponentReleaseEntry`를 현재 `CHANGELOG.md`로 호출했습니다(스크래치).

- 컴포넌트 수 `81` -> `0.1.0` 항목
- 컴포넌트 수 `82` -> `null`

## 원인

"어느 컴포넌트가 어느 릴리스에 들어왔는가"를 항목의 수 표기와 레지스트리 수의 일치로 추정했습니다. 수가 하나만 달라도 모든 컴포넌트의 연결이 함께 끊깁니다.

## 해결

- 도입 항목을 형식으로 정했습니다. `### 추가` 항목 가운데 `` `@sharpening/shadcn` 컴포넌트 ``로 시작하는 항목이 컴포넌트 도입 항목입니다.
- 한 컴포넌트의 도입 항목은 그 slug를 인라인 코드로 적은 가장 오래된 도입 항목이고, 없으면 가장 오래된 릴리스 도입 항목(`0.1.0`의 81종 항목)입니다. 수와 문구는 보지 않습니다.
- 도입 항목은 버전 이력에 늘 실리고, 릴리스된 버전이면 `release`로 표시돼 머리의 `SINCE`가 됩니다. `[Unreleased]`에 있는 동안은 `mention`이라 `SINCE`는 `Unreleased`입니다.
- 단위 테스트: `0.1.0` "3종" 항목 + `0.2.0` `stepper` 도입 + `[Unreleased]` `chat-input` 도입으로 5종을 만들어도 `tabs` · `card`는 `0.1.0`, `stepper`는 `0.2.0`, `chat-input`은 `SINCE` 없음(도입 항목은 이력에 `mention`)인지 확인합니다. 실제 데이터 테스트는 모든 문서가 도입 항목을 갖고, `release`가 없는 문서는 도입 항목이 `[Unreleased]`인 문서뿐인지 확인합니다.
- 현재 데이터에서 81종의 버전 이력은 수정 전과 같습니다(모두 `0.1.0`).

## 적용 시점

- 새 컴포넌트는 `[Unreleased]` `### 추가`에 ``- `@sharpening/shadcn` 컴포넌트 `<slug>` ``처럼 새 slug만 인라인 코드로 적은 도입 항목을 둡니다. 기존 컴포넌트의 기능 추가는 이 형식으로 시작하지 않습니다(그 slug를 적으면 도입 버전이 바뀝니다).
