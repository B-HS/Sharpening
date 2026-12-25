---
name: sharpening-ui
description: 사용자 프로젝트에서 Sharpening 디자인 시스템 규칙대로 화면 · 위젯 UI 를 새로 만들거나 이미 있는 화면의 모양 · 배치를 고치는 절차를 안내합니다. 읽을 문서, 코드를 쓰기 전에 내릴 결정(블루프린트, Server/Client 경계, 카탈로그 컴포넌트 선택, 격자 종류, 헤더 구조, 경계선 소유), 만드는 순서와 380px ~ 3840px 확인을 정합니다. Sharpening 으로 페이지 · 대시보드 · 설정 화면 · 폼 · 모달 · 헤더 · 탭 바를 만들어 달라거나 화면을 Sharpening 스타일로 바꾸거나 고쳐 달라는 요청에 씁니다. 패키지 설치와 설정은 sharpening-setup, 고쳐 달라는 말 없는 규칙 점검과 어긋나 보인다는 제보의 원인 확인은 sharpening-ui-review 가 맡습니다.
---

# sharpening-ui

사용자 프로젝트에서 화면 · 위젯 UI 를 Sharpening 규칙대로 새로 만들거나 이미 있는 화면의 모양 · 배치를 고칠 때 따르는 절차입니다. 읽기, 결정, 만들기, 확인 순서로 진행합니다.

## 1. 경로 규칙과 전제

- 이 skill 은 Sharpening 저장소 밖의 사용자 프로젝트에서 씁니다. Sharpening 저장소 자체에서 작업할 때는 이 skill 대신 그 저장소에 들어 있는 skills 를 씁니다.
- 규칙의 정본은 이 skill 폴더의 references 폴더에 든 문서 사본입니다. 이 문서는 읽을 곳과 순서만 정합니다. 이 문서의 예가 사본과 다르면 사본을 따릅니다.
- 사본 안에 적힌 docs 경로는 이 skill 폴더의 references 폴더 아래에 같은 경로로 들어 있습니다. 예를 들어 `docs/ai/RULES.md`는 `references/docs/ai/RULES.md`입니다.
- 사본에 없는 docs 경로(`docs/bug`, `docs/acknowledge`, `docs/quality-assurance` 같은 근거 기록)와 `packages/`, `apps/`, `scripts/`, `tokens/`로 시작하는 경로는 원본 저장소(https://github.com/B-HS/Sharpening) 기준입니다. 사용자 프로젝트에는 없으므로 필요하면 원본 저장소에서 봅니다.
- 사본의 `/examples/...` 화면과 `apps/showcase`의 파일은 원본 저장소의 쇼케이스입니다. 구조를 고르는 참고로만 씁니다.
- 사본의 `@shared/ui/<이름>`은 원본 쇼케이스의 별칭입니다. 패키지 방식이면 `@sharpening/core/components/<이름>`, 레지스트리 방식이면 `components.json`의 `aliases.ui` 아래 경로로 바꿔 읽습니다(`references/docs/adapters/nextjs-shadcn.md` 1-1절).
- 함수 선언 방식, 주석, 폴더 구조, 폼 라이브러리 같은 코드 규칙은 사용자 프로젝트에 정해진 규칙이 먼저입니다. 정해진 것이 없으면 `references/docs/ai/RULES.md` 8절과 `references/docs/adapters/nextjs-shadcn.md` 2절 · 4절을 따릅니다.
- 이번 대화에서 이미 읽은 문서는 다시 읽지 않습니다.
- Sharpening 이 아직 설치되지 않았으면 `sharpening-setup`으로 넘깁니다. 고쳐 달라는 말 없이 규칙에 맞는지 점검만 하는 일은 `sharpening-ui-review`가 맡습니다.
- 다른 skill 로 넘긴다는 말은 그 skill 의 절차를 이어서 따른다는 뜻입니다. 도구가 skill 을 이름으로 불러오지 못하면 이 skill 폴더 옆에 설치된 같은 이름의 폴더에서 SKILL.md 를 읽습니다.

## 2. 읽기

1. 프로젝트가 Sharpening 을 어떻게 쓰는지 확인합니다. `package.json`의 `@sharpening/` 패키지, `components.json`의 `registries`에 등록된 `@sharpening`, 전역 CSS 의 import 를 봅니다. 아무것도 없으면 `sharpening-setup`으로 넘깁니다.
2. `references/docs/ai/RULES.md` 1절 ~ 7절과 `references/docs/ai/DECISION-MATRIX.md`를 읽습니다. RULES 9절은 원본 저장소의 E2E 계약이라 읽지 않습니다.
3. `references/docs/ai/HARNESS-CONTRACT.md` 2절의 표를 읽습니다. 흔한 드리프트와 정답을 짝지은 표입니다. 같은 문서의 1절과 3절은 원본 저장소의 작업 절차라 읽지 않습니다.
4. 타깃 환경을 정하고(3절 1번) 아래 표의 타깃 행에서 어댑터 문서 하나만 읽습니다.
5. 아래 표에서 작업에 해당하는 행을 모두 골라 그 문서와 절을 읽습니다.

| 작업 종류                                      | 읽을 문서와 절                                                                                                                                                                                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 새 페이지 · 레이아웃                           | `references/docs/ai/DECISION-MATRIX.md` 1절, `references/docs/patterns/SHOWCASE-BLUEPRINTS.md`의 해당 시안, `references/docs/patterns/layouts-and-states.md` 1절 · 2절, `references/docs/ai/RULES.md` 5절 · 6절                                        |
| 기존 컴포넌트 조합                             | `references/docs/components/CATALOG.md`, 쓸 컴포넌트의 카테고리 명세(공통 불변식 절과 해당 컴포넌트 절), `references/docs/ai/DECISION-MATRIX.md` 3절 · 4절                                                                                             |
| 바 · 헤더 · 탭                                 | `references/docs/ai/RULES.md` 5절, `references/docs/patterns/layouts-and-states.md` 2절 · 4절, `references/docs/components/layout-and-navigation.md` 1절 · 2절, `references/docs/ai/DECISION-MATRIX.md` 4절                                            |
| 폼                                             | `references/docs/components/forms-and-actions.md`, `references/docs/adapters/nextjs-shadcn.md` 4절, `references/docs/ai/RULES.md` 4절(포커스 표시) · 5절(같은 행 높이) · 6절(모바일 상하, 태블릿 · PC 좌우)                                            |
| 오버레이(모달 · 메뉴 · 팝오버 · 툴팁 · 토스트) | `references/docs/components/overlays-and-feedback.md` 1절 ~ 3절, `references/docs/ai/RULES.md` 4절(그림자 허용 목록, 가운데 정렬) · 5절(메뉴 행 높이, 모션) · 6절(뷰포트 안 배치) · 7절(모달 포커스 복귀), `references/docs/ai/DECISION-MATRIX.md` 4절 |
| 데이터 화면(표 · 목록 · 지표)                  | `references/docs/ai/DECISION-MATRIX.md` 3절, `references/docs/patterns/layouts-and-states.md` 3절 · 5절, `references/docs/components/data-display-and-typography.md`, `references/docs/ai/RULES.md` 2절 · 5절(나란한 목록) · 7절                       |
| 에디토리얼 · 스크롤 · 목차                     | `references/docs/components/editorial-and-scroll.md`, `references/docs/ai/RULES.md` 5절(해시 · 포커스 · 목차 이동 위치) · 6절(뷰포트 고정 오버레이 레일, 가로 스크롤 레일), `references/docs/patterns/layouts-and-states.md` 2절                       |
| AI · 대화 · 관측                               | `references/docs/components/ai-and-observability.md`, `references/docs/patterns/SHOWCASE-BLUEPRINTS.md`의 시안 02                                                                                                                                      |
| 여러 언어를 쓰는 화면                          | `references/docs/adapters/nextjs-shadcn.md` 5절, 쓸 컴포넌트 명세의 문구 항목                                                                                                                                                                          |
| 타깃(하나만 읽음)                              | Next.js 는 `references/docs/adapters/nextjs-shadcn.md`, Nuxt 와 그 밖의 순수 CSS 웹은 `references/docs/adapters/nuxt.md`, SvelteKit 은 `references/docs/adapters/svelte.md`, React Native · Expo 는 `references/docs/adapters/react-native-expo.md`    |
| 순수 CSS(`.sp-*` 클래스)                       | `references/docs/components/CATALOG.md`의 Non-shadcn CSS 대응 열, 타깃 어댑터의 방식 A                                                                                                                                                                 |
| 토큰 조회                                      | `references/docs/tokens.json`(이름과 값), `references/docs/foundations/design-tokens.md`(명세)                                                                                                                                                         |

카테고리 명세는 아래 여섯 문서입니다. 컴포넌트가 속한 문서는 각 문서 첫머리의 `대상:` 줄에서 찾고, `대상:` 줄이 없는 마지막 문서는 컴포넌트 이름 제목에서 찾습니다.

- `references/docs/components/forms-and-actions.md`
- `references/docs/components/layout-and-navigation.md`
- `references/docs/components/data-display-and-typography.md`
- `references/docs/components/overlays-and-feedback.md`
- `references/docs/components/ai-and-observability.md`
- `references/docs/components/editorial-and-scroll.md`

## 3. 결정

코드를 쓰기 전에 아래 질문에 답합니다. 답은 추측으로 정하지 않고 사본에 맞춥니다. 사본에서 근거를 찾지 못하면 사용자에게 묻습니다.

1. 타깃 환경은 무엇입니까. 프로젝트의 프레임워크와 Sharpening 설치 방식(패키지, 레지스트리, 순수 CSS, React Native)으로 정하고 어댑터는 하나만 읽습니다.
2. 페이지 유형은 7종 블루프린트 중 무엇입니까. 근거: `references/docs/ai/DECISION-MATRIX.md` 1절, `references/docs/patterns/SHOWCASE-BLUEPRINTS.md`.
3. Next.js 타깃이면 어디까지가 Server Component 이고 어느 리프가 클라이언트입니까. 근거: `references/docs/ai/DECISION-MATRIX.md` 2절, `references/docs/adapters/nextjs-shadcn.md` 3절. 사본의 `app` · `widgets` · `features` 폴더 이름은 원본의 구조이므로 프로젝트의 구조에 맞춰 옮깁니다.
4. 카탈로그에 있는 컴포넌트로 됩니까. 근거: `references/docs/components/CATALOG.md`, `references/docs/ai/DECISION-MATRIX.md` 3절 · 4절. 없으면 멈추고 사용자에게 알립니다. 프로젝트에 컴포넌트를 직접 만들기로 하면 `references/docs/ai/EXTENDING-SHADCN.md` 3 ~ 6단계의 치환과 7단계의 쓰기 방향 · 포커스 표시 · 떠 있는 표면 항목을 따릅니다.
5. 헤더는 몇 단이고 어느 바가 고정됩니까. 근거: `references/docs/ai/RULES.md` 5절, `references/docs/patterns/layouts-and-states.md` 2절 · 4절.
6. 문서가 창 스크롤입니까, 높이가 고정된 분할 워크벤치입니까. 근거: `references/docs/ai/RULES.md` 5절, `references/docs/patterns/layouts-and-states.md` 2절.
7. 격자가 구역 격자입니까, 카드 목록 격자입니까. 근거: `references/docs/ai/RULES.md` 6절.
8. 각 경계선은 어느 요소가 소유합니까. 근거: `references/docs/ai/RULES.md` 4절, `references/docs/patterns/layouts-and-states.md` 4절.
9. 탭 · 버튼 묶음의 마지막 요소는 줄 끝 쪽 선을 유지합니까, 지웁니까. 근거: `references/docs/ai/RULES.md` 5절, `references/docs/patterns/layouts-and-states.md` 4절의 판별표.
10. 데이터를 불러오는 블록이 있습니까. 있으면 로딩 · 오류 · 빈 상태 · 결과를 어디서 나눕니까. 근거: `references/docs/patterns/layouts-and-states.md` 3절, `references/docs/ai/RULES.md` 7절.
11. 화면이 오른쪽에서 왼쪽으로 쓰는 언어(`dir='rtl'`)를 지원해야 합니까. 근거: `references/docs/ai/RULES.md` 4절의 쓰기 방향 항목.
12. 날짜를 고르는 칸이 있습니까. 브라우저 기본 날짜 칸(`<input type='date'>`) 대신 `DatePicker`를 쓰고, 직접 적기(`hasDateInput`), 비우기(`onClear`), 고를 수 없는 날(`isDateDisabled`), 폼 연결(`name` 또는 `ref`)이 필요한지 정합니다. 근거: `references/docs/components/forms-and-actions.md` 6절, `references/docs/adapters/nextjs-shadcn.md` 4절.
13. 화면이 한국어 말고 다른 언어도 보여야 합니까. 그렇다면 컴포넌트의 기본 문구(한국어)를 `LocaleProvider`와 `labels`로 바꿉니다. 근거: `references/docs/adapters/nextjs-shadcn.md` 5절.

## 4. 만들기

쓰기 전에 `references/docs/ai/PITFALLS.md` 1절에서 이번 작업에 해당하는 소절을 읽습니다. 아래 단계의 '함정' 줄이 그 소절 이름입니다. `references/docs/ai/HARNESS-CONTRACT.md` 2절 표의 왼쪽 열(금지)에 지금 쓰려는 모양이 있는지도 봅니다.

React Native 타깃은 아래 단계 대신 `references/docs/adapters/react-native-expo.md` 2절의 변환표, 4절의 프리미티브, 7절의 웹과 다른 결정을 따릅니다.

1. 구조를 둡니다. Next.js 타깃이면 서버에서 그릴 골격을 먼저 쓰고, 훅 · 이벤트 · 브라우저 API 가 필요한 리프만 클라이언트 파일로 나눕니다.
    - 규칙: `references/docs/adapters/nextjs-shadcn.md` 3절, `references/docs/ai/RULES.md` 7절. 다른 웹 타깃은 2절에서 고른 어댑터를 따릅니다.
2. 표면에 토큰을 줍니다. 반경 · 깊이 · 색 · 그림자를 토큰 클래스와 `--sp-*` 변수로만 정합니다.
    - 규칙: `references/docs/ai/RULES.md` 1절 · 3절 · 4절, `references/docs/foundations/design-tokens.md`
3. 경계선의 소유자를 정하고 선을 긋습니다. 외곽 컨테이너의 패딩과 구분선의 양끝 밀착도 이 단계에서 맞춥니다.
    - 규칙: `references/docs/ai/RULES.md` 4절, `references/docs/patterns/layouts-and-states.md` 4절
    - 함정: '선 · 테두리 · 상태 표현'
4. 바 · 헤더 · 고정 크롬을 맞춥니다. 높이, 고정 여부, 셀 묶음, 말단 선, `data-sticky-chrome` 표시를 봅니다.
    - 규칙: `references/docs/ai/RULES.md` 5절, `references/docs/patterns/layouts-and-states.md` 2절, `references/docs/adapters/nextjs-shadcn.md` 1절의 reset 계약
    - 함정: '바 · 고정 크롬 · 스크롤'
5. 같은 행에 놓인 컨트롤의 높이와 글자 · 아이콘 정렬을 맞춥니다.
    - 규칙: `references/docs/ai/RULES.md` 5절, `references/docs/components/forms-and-actions.md`의 공통 불변식
    - 함정: '레이아웃 · 반응형'
6. 상태를 채웁니다. 데이터를 불러오는 블록마다 로딩 · 오류 · 빈 상태 · 결과를 두고, 모든 컨트롤에 실제 동작을 연결합니다. 크게 보기의 원본 주소를 나중에 받으면 `ImageLightbox` 이미지의 `status` · `previewUrl`을, 이미지 실패의 이유를 보여야 하면 `MediaImage`의 `labels`를 씁니다(`references/docs/components/editorial-and-scroll.md` 3절).
    - 규칙: `references/docs/patterns/layouts-and-states.md` 3절, `references/docs/ai/RULES.md` 7절, `references/docs/ai/CHECKLIST.md` 12번
7. 반응형 전 구간을 맞춥니다. `380px`부터 `3840px`까지 넘침, 줄바꿈, 빈 공간을 봅니다.
    - 규칙: `references/docs/ai/RULES.md` 6절
    - 함정: '레이아웃 · 반응형', '타이포그래피 · 한글 줄바꿈 · 말줄임'
8. 쓰기 방향을 맞춥니다. 한쪽 여백 · 선 · 배치를 논리 방향으로 씁니다.
    - 규칙: `references/docs/ai/RULES.md` 4절의 쓰기 방향 항목과 그 아래 결정 대기 목록
    - 함정: '쓰기 방향'
9. 글자와 숫자를 맞춥니다. 크기, 굵기, 고정폭 글꼴의 쓰임새, 숫자 표시를 봅니다.
    - 규칙: `references/docs/ai/RULES.md` 2절
    - 함정: '타이포그래피 · 한글 줄바꿈 · 말줄임'
10. 접근성 이름, 포커스 표시, 터치 영역을 맞춥니다. 여러 언어를 쓰는 화면이면 Server Component(`Markdown`, `PaginationPrevious` 등)에 `labels`를 직접 넘겼는지도 봅니다.
    - 규칙: `references/docs/ai/RULES.md` 4절(포커스 표시) · 7절, 여러 언어는 `references/docs/adapters/nextjs-shadcn.md` 5절
    - 함정: '접근성 이름 · 역할 · 포커스', '터치 영역'
11. 떠 있는 표면을 쓰면 그림자, 뷰포트 안 배치, 포커스 복귀를 맞춥니다.
    - 규칙: `references/docs/ai/RULES.md` 4절 · 6절 · 7절, `references/docs/components/overlays-and-feedback.md`
    - 함정: '오버레이 · 하이드레이션'
12. 모션을 맞춥니다.
    - 규칙: `references/docs/ai/RULES.md` 5절의 마이크로 모션 항목
    - 함정: '바 · 고정 크롬 · 스크롤'(JS 로 스크롤할 때)

## 5. 확인

1. `sharpening-ui-review`의 '금지 패턴 검색' · '규칙 대조' · '함정 대조' 절로 바꾼 파일을 스스로 점검합니다. 보고는 만들지 않고, 위반이 나오면 4절의 해당 단계로 돌아가 고칩니다.
2. `references/docs/ai/CHECKLIST.md` 1번 ~ 16번을 자가 점검합니다. 17번과 18번은 원본 저장소의 검증 게이트라 사용자 프로젝트에 해당하지 않습니다. 15번 · 16번은 프로젝트에 다른 코드 규칙이 있으면 그 규칙으로 봅니다.
3. 프로젝트의 타입 검사 · 린트 · 빌드를 실행합니다. 명령은 `package.json`의 스크립트에서 찾고, 없으면 사용자에게 묻습니다.
4. 화면을 띄워 `380px`부터 `3840px`까지 `references/docs/ai/RULES.md` 6절의 브레이크포인트 폭에서 직접 봅니다. 이중 보더, 같은 행 높이, 넘침과 잘림, 빈 사분면, 닫혀 있던 표면을 연 상태를 봅니다.
5. 브라우저를 다루는 도구가 없으면 사용자에게 같은 항목을 봐 달라고 요청합니다.
6. 결과를 보고합니다. 실행하지 못한 검사와 보지 못한 폭은 통과로 적지 않고 '확인하지 못한 것'으로 따로 적습니다.

## 6. 하지 않는 것

- 토큰 값을 바꾸거나 덮어쓰지 않습니다. 컴포넌트 코드에 색이나 치수 값을 직접 적어 토큰을 건너뛰지도 않습니다(`references/docs/ai/RULES.md` 3절). 새 값이 필요하면 사용자에게 알립니다.
- 패키지 방식으로 설치한 `node_modules` 안의 컴포넌트를 고치지 않습니다. 패키지에 결함이 있어 보이면 원본 저장소의 문제로 보고합니다. 레지스트리로 받은 컴포넌트 파일은 프로젝트 소스이므로 같은 규칙으로 고칠 수 있습니다.
- 결정 대기 영역을 임의로 바꾸지 않습니다. 목록은 `references/docs/ai/RULES.md` 4절의 '결정 대기(바꾸지 않음)' 항목과 두께 예외 항목, `references/docs/ai/PITFALLS.md` 5절에 있습니다.
- 아무 동작도 하지 않는 필터 · 버튼 · 단축키 라벨을 두지 않습니다(`references/docs/ai/CHECKLIST.md` 12번).
- 원본 저장소 전용 명령(검증 게이트, E2E, 토큰 · 문서 생성)을 사용자 프로젝트에서 실행하려 하지 않습니다.
- 실행하지 않은 검사나 보지 않은 화면을 통과했다고 쓰지 않습니다.
