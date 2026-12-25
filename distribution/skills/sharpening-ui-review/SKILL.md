---
name: sharpening-ui-review
description: 사용자 프로젝트의 화면 · 컴포넌트 코드를 Sharpening 디자인 시스템 규칙에 대조해 위반을 파일과 줄, 근거 문서와 절, 고치는 방법으로 보고합니다. 금지 패턴 검색(rounded-lg 이상, font-bold, 그림자, hex 색, 물리 방향 클래스), CHECKLIST.md · RULES.md 대조, PITFALLS.md 화면 함정과 컴포넌트 명세 대조, 이중 보더 · 행 높이 · 넘침처럼 380px ~ 3840px 화면에서 재야 아는 항목 순으로 봅니다. Sharpening 규칙에 맞는지 리뷰 · 점검 · 검수해 달라는 요청과 고쳐 달라는 말 없이 화면이 어긋나 보인다는 제보의 원인 확인에 씁니다. 기본은 읽기 전용이고 요청이 있을 때만 고칩니다. 화면을 만들거나 고치는 일은 sharpening-ui, 설치 · 설정 문제는 sharpening-setup 이 맡습니다.
---

# sharpening-ui-review

사용자 프로젝트의 화면 · 컴포넌트 코드가 Sharpening 규칙에 맞는지 대조해 위반을 보고하는 절차입니다.

## 1. 경로 규칙과 전제

- 이 skill 은 Sharpening 저장소 밖의 사용자 프로젝트에서 씁니다. Sharpening 저장소 자체를 점검할 때는 이 skill 대신 그 저장소에 들어 있는 skills 를 씁니다.
- 규칙의 정본은 이 skill 폴더의 references 폴더에 든 문서 사본입니다. 이 문서는 대조할 곳과 순서만 정합니다. 이 문서의 예가 사본과 다르면 사본을 따릅니다.
- 사본 안에 적힌 docs 경로는 이 skill 폴더의 references 폴더 아래에 같은 경로로 들어 있습니다. 예를 들어 `docs/ai/RULES.md`는 `references/docs/ai/RULES.md`입니다.
- 사본에 없는 docs 경로(`docs/bug`, `docs/acknowledge`, `docs/quality-assurance` 같은 근거 기록)와 `packages/`, `apps/`, `scripts/`, `tokens/`로 시작하는 경로는 원본 저장소(https://github.com/B-HS/Sharpening) 기준입니다. 사용자 프로젝트에는 없으므로 필요하면 원본 저장소에서 봅니다.
- 사본의 `@shared/ui/<이름>`은 원본 쇼케이스의 별칭입니다. 패키지 방식이면 `@sharpening/core/components/<이름>`, 레지스트리 방식이면 `components.json`의 `aliases.ui` 아래 경로로 바꿔 읽습니다(`references/docs/adapters/nextjs-shadcn.md` 1-1절).
- 원본 저장소의 기계 검사와 E2E 는 사용자 프로젝트에 없습니다. 이 절차는 그 대신 3절의 금지 패턴 검색과 6절의 화면 확인을 씁니다.
- 기본은 읽기 전용입니다. 소스와 문서를 고치지 않고 보고만 합니다. 검색, 프로젝트 검사 실행, 화면을 띄워 재는 일, 잰 뒤에 지우는 임시 파일은 읽기 전용을 어기지 않습니다.
- 고쳐 달라는 요청이 있을 때만 고칩니다(8절).
- 이번 대화에서 이미 읽은 문서는 다시 읽지 않습니다.
- 화면을 새로 만들거나 고치는 일은 `sharpening-ui`, 스타일이 적용되지 않거나 패키지를 찾지 못하는 설치 · 설정 문제는 `sharpening-setup`이 맡습니다.
- 다른 skill 로 넘긴다는 말은 그 skill 의 절차를 이어서 따른다는 뜻입니다. 도구가 skill 을 이름으로 불러오지 못하면 이 skill 폴더 옆에 설치된 같은 이름의 폴더에서 SKILL.md 를 읽습니다.

## 2. 범위 정하기와 읽기

1. 점검 대상을 정합니다. 대상은 작업 트리의 변경(`git status`와 `git diff`로 바뀐 파일 확인), 커밋된 변경(브랜치 · PR), 지정된 파일 · 디렉터리, 화면(라우트), 제보된 증상 중 하나입니다. 대상이 분명하지 않으면 사용자에게 묻습니다.
2. 커밋된 변경이면 기준 브랜치와의 차이(`git diff <기준>...HEAD`)로 바뀐 파일을 확인합니다. 기준 브랜치를 알 수 없으면 사용자에게 묻습니다.
3. 대상이 화면이나 증상이면 그 라우트의 진입 파일에서 시작해 화면이 import 하는 파일을 따라갑니다.
4. 프로젝트가 Sharpening 을 어떻게 쓰는지 확인합니다(패키지, 레지스트리, 순수 CSS, React Native). 레지스트리로 받은 컴포넌트 파일은 프로젝트 소스라 점검 대상이고, `node_modules` 안의 패키지 파일은 대상이 아닙니다.
5. `references/docs/ai/CHECKLIST.md`, `references/docs/ai/RULES.md` 1절 ~ 8절, `references/docs/ai/HARNESS-CONTRACT.md` 2절을 읽습니다. RULES 9절과 HARNESS-CONTRACT 1절 · 3절은 원본 저장소 전용이라 읽지 않습니다.
6. 아래 표에서 대상에 해당하는 행의 문서를 읽습니다.
7. 제보된 증상이 대상이면 증상에 해당하는 규칙 절과 6절의 항목을 먼저 확인합니다. 원인이 규칙이 남겨 둔 예외나 결정 대기 영역이면 위반이 아니라는 점을 보고합니다(7절).

| 대상                                        | 더 읽을 문서와 절                                                                                                                                                                                    |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js 화면                                | `references/docs/adapters/nextjs-shadcn.md` 1절 · 3절 · 4절, `references/docs/ai/DECISION-MATRIX.md`, `references/docs/patterns/layouts-and-states.md`, 화면이 쓰는 컴포넌트의 카테고리 명세         |
| 레지스트리로 받은 컴포넌트 파일             | 그 컴포넌트의 카테고리 명세, `references/docs/ai/EXTENDING-SHADCN.md` 3 ~ 8단계, `references/docs/adapters/nextjs-shadcn.md` 3.5절                                                                   |
| 순수 CSS(`.sp-*`, Nuxt · SvelteKit 방식 A)  | `references/docs/adapters/nuxt.md` 또는 `references/docs/adapters/svelte.md`의 방식 A, `references/docs/components/CATALOG.md`의 Non-shadcn CSS 대응 열, `references/docs/ai/RULES.md` 4절           |
| shadcn-vue · shadcn-svelte 컴포넌트(방식 B) | `references/docs/adapters/nuxt.md` 또는 `references/docs/adapters/svelte.md`의 방식 B, `references/docs/ai/EXTENDING-SHADCN.md` 3 ~ 6단계, CSS 변수 이름과 시각 토큰은 `references/docs/tokens.json` |
| React Native · Expo                         | `references/docs/adapters/react-native-expo.md` 2절 · 5절 · 7절                                                                                                                                      |

카테고리 명세는 `references/docs/components/forms-and-actions.md`, `references/docs/components/layout-and-navigation.md`, `references/docs/components/data-display-and-typography.md`, `references/docs/components/overlays-and-feedback.md`, `references/docs/components/ai-and-observability.md`, `references/docs/components/editorial-and-scroll.md`입니다. 컴포넌트가 속한 문서는 각 문서 첫머리의 `대상:` 줄이나 컴포넌트 이름 제목에서 찾습니다.

## 3. 금지 패턴 검색

1. 대상 파일에서 5번 목록의 패턴을 확장 정규식으로 검색합니다. 도구에 검색 기능이 있으면 그것을 쓰고, 없으면 아래 형식의 `grep`을 씁니다. `<패턴>`과 `<대상 경로>`는 바꿔 넣습니다.

```bash
grep -rnE --exclude-dir=node_modules --include='*.tsx' --include='*.ts' --include='*.jsx' --include='*.css' --include='*.vue' --include='*.svelte' '<패턴>' <대상 경로>
```

2. 패턴은 POSIX 확장 정규식 문법만 씁니다. `\b` 같은 확장 문법을 더하면 검색 도구에 따라 다르게 동작할 수 있으므로 그대로 씁니다.
3. 검색 결과는 후보입니다. 줄마다 근거 절을 읽고, 그 절이 남겨 둔 예외인지 확인한 뒤 위반으로 넣습니다.
4. 검색에 걸리지 않아도 4절부터 6절까지를 건너뛰지 않습니다. 검색은 금지 목록에 있는 문자열만 찾습니다.
5. 찾는 것, 패턴, 근거와 예외는 아래와 같습니다.
    - `rounded-md` 이상의 반경: `rounded-(md|lg|xl|2xl|3xl|full)`. 근거는 `references/docs/ai/RULES.md` 1절입니다. `rounded-full`은 장식용만 금지입니다.
    - 굵기 700 이상: `font-(bold|extrabold|black)|font-\[(7|8|9)00\]|(font-weight|fontWeight):[[:space:]]*.?(700|800|900|bold)`. 근거는 `references/docs/ai/RULES.md` 2절, React Native 는 `references/docs/adapters/react-native-expo.md` 2절입니다.
    - 그림자: `shadow(-(2xs|xs|sm|md|lg|xl|2xl))?([^-a-z0-9]|$)|shadow-(inner|\[|\()|boxShadow`. 근거는 `references/docs/ai/RULES.md` 4절이고, 그 절의 허용 목록(떠 있는 표면, 플로팅 스크롤 버튼)만 예외입니다.
    - 색 값 직접 기입: `#[0-9a-fA-F]{3,8}([^-0-9a-zA-Z_]|$)|(rgba?|hsla?|oklch)\(`. 근거는 `references/docs/ai/RULES.md` 3절입니다. 바꿀 의미 토큰은 `references/docs/foundations/design-tokens.md` 1절 · 2절에서 찾습니다.
    - 호버 테두리와 두 줄 포커스: `hover:border-foreground|focus-visible:ring-`. 근거는 `references/docs/ai/RULES.md` 4절입니다. 안쪽 `ring-1`은 바 셀에만 쓰고, 네 변 테두리 컨트롤은 `focus-visible:border-ring` 한 줄입니다.
    - 물리 방향: `(^|[^a-z])([mp][lr]|left|right)-([0-9]|auto|px|\[)|border-[lr]([^a-z]|$)|text-(left|right)([^a-z]|$)|(margin|padding|border)-(left|right)|(margin|padding)(Left|Right)`. 근거는 `references/docs/ai/RULES.md` 4절의 쓰기 방향 항목입니다. 사용처가 쪽을 고르는 API, 뷰포트 고정 배치, 결정 대기 목록, `TabsTrigger`의 `border-r` + `rtl:` 변형은 예외입니다.
    - 스크롤 오프셋과 가운데 정렬: `scroll-mt-|translate-[xy]-1/2`. 근거는 `references/docs/ai/RULES.md` 5절(`scroll-mt-*`를 두지 않음)과 4절 · 7절(표면과 `Button`을 `translate`로 가운데 놓지 않음)입니다.
    - 한글 줄바꿈 유틸리티: `break-(keep|words)`. 근거는 `references/docs/ai/RULES.md` 2절입니다. 줄바꿈은 `@sharpening/css/reset`이 맡습니다.
    - 함께 봐야 하는 위치: `overflow-x-auto|sticky|space-y-`. 가로 스크롤의 `overflow-y-hidden` 병기와 최상단 헤더의 `border-b` 전용은 `references/docs/ai/RULES.md` 5절, 카드를 쌓은 목록은 `references/docs/ai/DECISION-MATRIX.md` 3절에 대조합니다.

## 4. 규칙 대조

1. `references/docs/ai/CHECKLIST.md`의 1번부터 16번까지를 순서대로 대상 코드에 대조합니다. 17번과 18번은 원본 저장소의 검증 게이트라 대상이 아닙니다.
2. 위반마다 근거 절을 답니다. 체크리스트 번호와 근거 절은 아래처럼 대응합니다.

| `references/docs/ai/CHECKLIST.md` 항목 | 근거                                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1                                      | `references/docs/ai/RULES.md` 1절                                                                                                     |
| 2 · 5                                  | `references/docs/ai/RULES.md` 2절                                                                                                     |
| 4                                      | `references/docs/ai/RULES.md` 3절                                                                                                     |
| 3 · 6 · 7                              | `references/docs/ai/RULES.md` 4절(7번의 탭 말단 선은 5절)                                                                             |
| 8 · 9 · 10                             | `references/docs/ai/RULES.md` 5절                                                                                                     |
| 11                                     | `references/docs/ai/RULES.md` 6절                                                                                                     |
| 12                                     | `references/docs/ai/RULES.md` 7절, `references/docs/patterns/layouts-and-states.md` 3절                                               |
| 13                                     | `references/docs/ai/RULES.md` 7절, `references/docs/adapters/nextjs-shadcn.md` 3절(Next.js 만, 폴더 이름은 프로젝트 구조에 맞춰 읽음) |
| 14                                     | `references/docs/adapters/nextjs-shadcn.md` 3.5절(레지스트리로 받았거나 프로젝트가 직접 감싼 Radix 컴포넌트만)                        |
| 15                                     | `references/docs/ai/RULES.md` 8절                                                                                                     |
| 16                                     | `references/docs/adapters/nextjs-shadcn.md` 4절                                                                                       |

3. 15번과 16번은 코드 규칙입니다. 사용자 프로젝트가 다른 코드 규칙이나 폼 라이브러리를 정해 두었으면 프로젝트 규칙을 따르고 위반으로 보고하지 않습니다.
4. `references/docs/ai/RULES.md`를 1절부터 7절까지 훑어 체크리스트에 없는 항목을 대조합니다.
    - 2절: 고정폭 글꼴의 쓰임새, 한글 줄바꿈
    - 4절: 가운데 정렬 방식, `position` 유틸리티, 쓰기 방향
    - 5절: 메뉴 행 높이, 해시 · 포커스 이동 위치
    - 6절: 격자 종류별 높이 처리, 고정 높이 바, 떠 있는 표면의 배치
    - 7절: 터치 영역, 접근성 이름, 모달 포커스 복귀
5. 여러 언어를 쓰는 프로젝트면 컴포넌트의 기본 문구(한국어)가 다른 언어 화면에 남지 않는지 `references/docs/adapters/nextjs-shadcn.md` 5절에 대조합니다. `LocaleProvider`가 `Toaster`까지 감싸는지, `locale`과 `labels`를 함께 넘기는지, `LocaleProvider`를 읽지 못하는 Server Component(같은 절의 표)에 `labels`를 넘기는지 봅니다.
6. `references/docs/ai/HARNESS-CONTRACT.md` 2절 표의 왼쪽 열과 같은 모양이 대상에 있는지 봅니다.
7. 컴포넌트를 명세대로 썼는지 카테고리 명세에 대조합니다. 상황에 맞는 컴포넌트를 골랐는지는 `references/docs/ai/DECISION-MATRIX.md` 3절 · 4절에 대조합니다.
8. React Native 대상은 `references/docs/adapters/react-native-expo.md` 2절의 변환표와 7절의 웹과 다른 결정에 대조합니다.

## 5. 함정 대조

1. `references/docs/ai/PITFALLS.md` 1절에서 대상에 해당하는 소절을 골라 항목마다 대조합니다.
2. 레지스트리로 받은 컴포넌트 파일을 프로젝트에서 고친 변경이면 2절도 대조합니다.
3. 함정에 걸린 곳은 항목 ID 를 근거로 답니다. 항목 끝의 근거 기록 경로는 원본 저장소에만 있습니다.
4. 함정 항목이 규칙 문서와 다르면 규칙 문서를 따릅니다(`references/docs/ai/PITFALLS.md` 머리말).

## 6. 화면에서 확인

이중 보더, 같은 행 높이, 넘침과 잘림, 터치 영역, RTL 거울 배치, `380px`과 `3840px`의 모습은 그려진 결과를 재야 알 수 있습니다.

1. 프로젝트의 개발 서버나 미리보기 명령을 `package.json`의 스크립트에서 찾아 화면을 띄웁니다. 명령을 알 수 없으면 사용자에게 묻습니다.
2. `380px`과 `3840px`, 그 사이의 브레이크포인트 폭(`references/docs/ai/RULES.md` 6절)에서 대상 화면을 봅니다.
3. 브라우저를 다루는 도구가 있으면 계산 스타일과 좌표로 잽니다. 맞닿은 두 요소의 테두리가 한 좌표에 겹치는지, 같은 행 컨트롤 높이가 같은지(`references/docs/ai/RULES.md` 5절), 문서와 요소의 `scrollWidth`가 `clientWidth`보다 큰지, 굵은 포인터에서 작은 아이콘 버튼의 터치 영역이 `44px` 이상인지(같은 문서 7절)를 봅니다.
4. 프로젝트가 `dir='rtl'`을 지원하면 RTL 에서 선 · 여백 · 표면 안 배치가 거울로 놓이는지 봅니다(같은 문서 4절).
5. 재기 전에 `references/docs/ai/PITFALLS.md` 3절의 E-01 과 E-21 을 읽습니다. 문서 가로 넘침이 `0`이어도 `overflow-hidden` 안의 잘림은 남을 수 있고, 닫혀 있던 표면은 연 상태로 재야 합니다.
6. 브라우저를 다루는 도구가 없거나 잴 수 없었던 항목은 통과로 적지 않고 '확인하지 못한 것'으로 보고합니다.

## 7. 보고 형식

아래 세 묶음으로 나눠 보고합니다. 묶음을 섞지 않습니다.

1. 위반: 항목마다 파일과 줄, 무엇이 어긋나는지, 근거 문서와 절(함정이면 항목 ID), 고치는 방법을 적습니다.
2. 확인하지 못한 것: 항목마다 무엇을 확인하지 못했는지, 이유, 확인하는 데 필요한 것을 적습니다.
3. 규칙에는 없지만 의심되는 것: 근거 문서가 없다는 점을 밝히고 왜 의심하는지 적습니다.

아래는 위반으로 보고하지 않습니다.

- 결정 대기 영역: `references/docs/ai/RULES.md` 4절의 '결정 대기(바꾸지 않음)' 항목과 두께 예외 항목의 정책 미결 부분, `references/docs/ai/PITFALLS.md` 5절.
- 사본이 '정해지지 않았습니다'나 미결로 적어 둔 범위. 필요하면 세 번째 묶음에 미결이라는 점과 함께 적습니다.
- 규칙이 이름을 들어 남겨 둔 예외. `references/docs/ai/RULES.md` 4절의 물리 방향을 남기는 곳과 5절의 `TabsTrigger` 말단 선이 그 예입니다.
- `node_modules` 안의 Sharpening 패키지 파일. 패키지 결함으로 보이면 원본 저장소의 문제로 세 번째 묶음에 적습니다.

## 8. 고쳐 달라는 요청이 있을 때

1. 7절의 보고를 먼저 만듭니다.
2. 화면의 위반은 `sharpening-ui`의 '만들기' 절과 '하지 않는 것' 절을 따라 고칩니다.
3. 레지스트리로 받은 컴포넌트 파일의 위반은 같은 규칙과 `references/docs/ai/EXTENDING-SHADCN.md` 3 ~ 8단계를 따라 고칩니다.
4. 같은 결함을 만드는 클래스 조합을 프로젝트 전체에서 검색해 함께 고칩니다. 같은 불변식을 가진 형제 컴포넌트도 함께 맞춥니다(`references/docs/ai/PITFALLS.md` 4절 D-07 의 원칙).
5. 3절부터 6절까지 다시 점검하고 남은 항목을 다시 보고합니다.
6. 프로젝트의 타입 검사 · 린트 · 빌드를 실행하고 결과를 보고합니다.

## 9. 하지 않는 것

- 요청 없이 소스와 문서를 고치지 않습니다.
- 실행하지 않은 검사나 재지 않은 항목을 통과했다고 쓰지 않습니다.
- 결정 대기 영역을 고치라고 제안하지 않습니다.
- `node_modules` 안의 패키지 파일을 고치라고 제안하지 않습니다.
- 원본 저장소 전용 명령(검증 게이트, E2E, 토큰 · 문서 생성)을 사용자 프로젝트에서 실행하려 하지 않습니다.
