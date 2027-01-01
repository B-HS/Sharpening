---
name: sharpening-design
description: Sharpening 디자인 시스템 규칙에 따라 화면 · 위젯 UI 를 새로 만들거나 이미 있는 화면의 모양 · 배치를 고치는 절차를 안내합니다. 읽을 docs 문서, 코드를 쓰기 전에 내릴 결정(블루프린트, Server Component 경계, shadcn 컴포넌트 선택, 격자, 헤더 구조), 만드는 순서를 정합니다. 페이지 · 레이아웃 · 헤더 · 탭 바 · 폼 · 모달 · 대시보드를 만들어 달라거나 apps/showcase 화면의 모양 · 배치를 고쳐 달라는 요청에 씁니다. packages 아래 컴포넌트 소스를 더하거나 고치는 일과 토큰 값 변경은 sharpening-extend 가 맡고, 그 안에서 모양을 정할 때만 이 skill 을 함께 씁니다. 규칙 대조 점검과 어긋나 보인다는 제보의 원인 확인은 sharpening-review, 완료 전 검증은 sharpening-verify 가 맡습니다.
---

# sharpening-design

화면 · 위젯 UI 를 Sharpening 규칙대로 새로 만들거나 이미 있는 화면의 모양 · 배치를 고칠 때 따르는 절차입니다. `docs/ai/HARNESS-CONTRACT.md` 1절의 Read → Decide → Build → Verify 를 작업 순서로 풉니다.

## 1. 적용 범위와 전제

- 규칙의 정본은 `docs/`입니다. 이 문서는 읽을 곳과 순서만 정합니다.
- 이 문서에 적힌 예가 정본과 다르면 정본을 따릅니다.
- `AGENTS.md`의 디자인 핵심 불변식은 이 문서에 다시 적지 않습니다. `AGENTS.md`가 대화에 로드돼 있지 않으면 먼저 읽습니다.
- 이번 대화에서 이미 읽은 문서는 다시 읽지 않습니다.
- 대상은 쇼케이스 화면(`apps/showcase/src`의 `app` · `widgets` · `features`)을 만들거나 고치는 일입니다.
- 패키지 컴포넌트(`packages/shadcn`, `packages/css`, `packages/native`, `packages/scrollbar-toc`)의 소스를 고치는 일은 `sharpening-extend`에서 시작합니다. 그 skill 이 모양을 정하는 단계에서 이 문서의 2절 ~ 4절을 따르게 합니다.
- 패키지에 새 컴포넌트를 더하는 일과 토큰 값을 바꾸는 일도 `sharpening-extend`가 맡습니다.
- 이미 쓴 코드를 규칙에 대조하기만 하는 일과 화면이 어긋나 보인다는 제보의 원인 확인은 `sharpening-review`가 맡습니다.
- 검증 명령을 실행해 완료를 확인하는 일은 `sharpening-verify`가 맡습니다.
- 다른 skill 로 넘긴다는 말은 그 skill 의 절차를 이어서 따른다는 뜻입니다. 도구가 skill 을 이름으로 불러오지 못하면 `.claude/skills/<이름>/SKILL.md`를 읽습니다.

## 2. 읽기

1. `docs/PROCESS.md`와 `docs/HANDOFF.md`에서 진행 중인 작업과 미결 사항을 확인합니다.
2. `docs/ai/HARNESS-CONTRACT.md` 1절과 2절을 읽습니다. 2절 표는 흔한 드리프트와 정답을 짝지어 둔 표입니다.
3. `docs/ai/RULES.md` 1절 ~ 8절과 `docs/ai/DECISION-MATRIX.md`를 읽습니다. `AGENTS.md`의 문서 진입 순서로 이미 읽었으면 5번 표가 가리키는 절만 다시 확인합니다. `docs/ai/RULES.md` 9절은 3절 11번에서 읽습니다.
4. 타깃 환경과 페이지 유형을 먼저 정합니다(3절 1번 · 2번). 아래 표의 타깃 프레임워크 행과 시안은 이 답으로 고릅니다.
5. 아래 표에서 작업에 해당하는 행을 모두 골라 그 문서와 절을 읽습니다.
6. 표에 없는 작업이면 `docs/llms.txt`의 상황별 필독 라우팅에서 읽을 문서를 찾습니다.

| 작업 종류                                      | 읽을 문서와 절                                                                                                                                                                                                                                                                   |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 페이지 · 레이아웃                           | `docs/ai/DECISION-MATRIX.md` 1절, `docs/patterns/SHOWCASE-BLUEPRINTS.md`의 해당 시안, `docs/patterns/layouts-and-states.md` 1절 · 2절, `docs/ai/RULES.md` 5절 · 6절                                                                                                              |
| 기존 컴포넌트 조합                             | `docs/components/CATALOG.md`, 쓸 컴포넌트가 속한 카테고리 명세(공통 불변식 절이 있으면 그 절과 해당 컴포넌트 절), `docs/ai/DECISION-MATRIX.md` 3절 · 4절                                                                                                                         |
| 바 · 헤더 · 탭                                 | `docs/ai/RULES.md` 5절, `docs/patterns/layouts-and-states.md` 2절 · 4절, `docs/components/layout-and-navigation.md` 1절 · 2절, `docs/ai/DECISION-MATRIX.md` 4절                                                                                                                  |
| 폼                                             | `docs/components/forms-and-actions.md`, `docs/adapters/nextjs-shadcn.md` 4절, `docs/ai/RULES.md` 4절(포커스 표시) · 5절(같은 행 높이) · 6절(모바일 상하, 태블릿 · PC 좌우)                                                                                                       |
| 오버레이(모달 · 메뉴 · 팝오버 · 툴팁 · 토스트) | `docs/components/overlays-and-feedback.md` 1절 ~ 3절, `docs/ai/RULES.md` 4절(그림자 허용 목록, 가운데 정렬) · 5절(메뉴 행 높이, 모션) · 6절(뷰포트 안 배치) · 7절(모달 포커스 복귀), `docs/ai/DECISION-MATRIX.md` 4절                                                            |
| 데이터 화면(표 · 목록 · 지표)                  | `docs/ai/DECISION-MATRIX.md` 3절, `docs/patterns/layouts-and-states.md` 3절 · 5절, `docs/components/data-display-and-typography.md`, `docs/ai/RULES.md` 2절 · 5절(나란한 목록) · 7절                                                                                             |
| 에디토리얼 · 스크롤 · 목차                     | `docs/components/editorial-and-scroll.md`, `docs/ai/RULES.md` 5절(해시 · 포커스 · 목차 이동 위치) · 6절(뷰포트 고정 오버레이 레일, 가로 스크롤 레일), `docs/patterns/layouts-and-states.md` 2절                                                                                  |
| AI · 대화 · 관측                               | `docs/components/ai-and-observability.md`, `docs/patterns/SHOWCASE-BLUEPRINTS.md`의 시안 02                                                                                                                                                                                      |
| 타깃 프레임워크(하나만 읽음)                   | Next.js + shadcn 은 `docs/adapters/nextjs-shadcn.md`, Nuxt 는 `docs/adapters/nuxt.md`, Svelte 는 `docs/adapters/svelte.md`, React Native 는 `docs/adapters/react-native-expo.md`, iPhone(SwiftUI)은 `docs/ios/RULES.md` · `docs/ios/SCREENS.md` · `docs/adapters/ios-swiftui.md` |
| 토큰 조회                                      | `docs/tokens.json`(이름과 값), `docs/foundations/design-tokens.md`(명세)                                                                                                                                                                                                         |
| 설계 근거 확인                                 | `docs/foundations/PROVENANCE.md`                                                                                                                                                                                                                                                 |

카테고리 명세는 아래 여섯 문서입니다. 컴포넌트가 속한 문서는 각 문서 첫머리의 `대상:` 줄에서 찾습니다. `대상:` 줄이 없는 마지막 문서는 컴포넌트 이름 제목에서 찾습니다.

- `docs/components/forms-and-actions.md`
- `docs/components/layout-and-navigation.md`
- `docs/components/data-display-and-typography.md`
- `docs/components/overlays-and-feedback.md`
- `docs/components/ai-and-observability.md`
- `docs/components/editorial-and-scroll.md`

## 3. 결정

코드를 쓰기 전에 아래 질문에 답합니다. 답은 추측으로 정하지 않고 근거 문서에 맞춥니다(`docs/ai/HARNESS-CONTRACT.md` 1절 2번). 문서에서 근거를 찾지 못하면 사용자에게 묻습니다.

1. 타깃 환경은 무엇입니까. 이 저장소의 쇼케이스(`apps/showcase`)는 Next.js 입니다(`AGENTS.md`). 그 밖의 타깃은 `docs/llms.txt`의 상황별 필독 라우팅에서 어댑터를 고릅니다. 근거: `docs/ai/HARNESS-CONTRACT.md` 1절 1번(어댑터는 하나만 읽음).
2. 페이지 유형은 8종 블루프린트 중 무엇입니까. 근거: `docs/ai/DECISION-MATRIX.md` 1절, `docs/patterns/SHOWCASE-BLUEPRINTS.md`. 기준 시안의 실제 구현 파일 경로는 뒤 문서의 시안별 항목에 적혀 있습니다.
3. Next.js 타깃이면 어디까지가 Server Component 이고 어느 리프가 클라이언트입니까. 근거: `docs/ai/DECISION-MATRIX.md` 2절, `docs/adapters/nextjs-shadcn.md` 3.2절 · 3.3절.
4. 카탈로그에 있는 컴포넌트로 됩니까. 근거: `docs/components/CATALOG.md`, `docs/ai/DECISION-MATRIX.md` 3절 · 4절. 없으면 여기서 멈춥니다. 패키지에 새 컴포넌트를 더하는 일은 요청 범위를 넓히므로 사용자에게 먼저 확인한 뒤 `sharpening-extend`로 넘깁니다. 그 절차가 끝나면 5번부터 이어 갑니다.
5. 헤더는 몇 단이고 어느 바가 고정됩니까. 근거: `docs/ai/RULES.md` 5절, `docs/patterns/layouts-and-states.md` 2절 · 4절.
6. 문서가 창 스크롤입니까, 높이가 고정된 분할 워크벤치입니까. 근거: `docs/ai/RULES.md` 5절, `docs/patterns/layouts-and-states.md` 2절(문서 끝 레일 포함).
7. 격자가 구역 격자입니까, 카드 목록 격자입니까. 근거: `docs/ai/RULES.md` 6절.
8. 각 경계선은 어느 요소가 소유합니까. 근거: `docs/ai/RULES.md` 4절(단일 경계 소유), `docs/patterns/layouts-and-states.md` 4절.
9. 탭 · 버튼 묶음의 마지막 요소는 줄 끝 쪽 선을 유지합니까, 지웁니까. 근거: `docs/ai/RULES.md` 5절, `docs/patterns/layouts-and-states.md` 4절의 판별표.
10. 데이터를 불러오는 블록이 있습니까. 있으면 로딩 · 오류 · 빈 상태 · 결과를 어디서 나눕니까. 근거: `docs/patterns/layouts-and-states.md` 3절, `docs/ai/RULES.md` 7절.
11. 고치는 요소가 E2E 가 기대는 속성이나 접근성 이름을 갖고 있습니까. 근거: `docs/ai/RULES.md` 9절.

## 4. 만들기

쓰기 전에 아래를 읽습니다.

- `docs/ai/PITFALLS.md` 1절에서 이번 작업에 해당하는 소절을 읽습니다. 아래 단계의 '함정' 줄이 그 소절 이름입니다.
- 패키지 컴포넌트의 소스를 고치는 작업이면 `sharpening-extend`의 '기존 패키지 컴포넌트 수정' 절을 먼저 따릅니다. 그 절에 명세와 E2E 계약을 확인하는 단계가 있습니다.
- 결함을 고치는 작업이면 `docs/ai/PITFALLS.md` 4절도 읽습니다(같은 결함을 가진 형제 컴포넌트, 안내 문구와 데모 코드의 일치, 유틸리티를 지운 뒤의 계산 스타일).
- `docs/ai/HARNESS-CONTRACT.md` 2절 표에서 지금 쓰려는 모양이 왼쪽 열(금지)에 있는지 확인합니다.

아래 순서로 만듭니다. 구조를 먼저 두는 근거는 `docs/ai/HARNESS-CONTRACT.md` 1절 2번입니다. 로딩 `Skeleton`은 결과와 같은 높이 · 열 구조여야 하므로(`docs/patterns/layouts-and-states.md` 3절) 상태는 레이아웃 뒤에 채웁니다. 나머지는 바깥 구조에서 안쪽 세부로 가는 작업 순서이고 규칙의 우선순위가 아닙니다.

1. 구조를 둡니다. Next.js 타깃이면 서버에서 그릴 골격을 먼저 쓰고, 훅 · 이벤트 · 브라우저 API 가 필요한 리프만 클라이언트 파일로 나눕니다.
    - 규칙: `docs/adapters/nextjs-shadcn.md` 2절 · 3절, `docs/ai/RULES.md` 7절 · 8절. 다른 타깃은 이 문서의 읽기 단계에서 고른 어댑터 문서를 따릅니다.
2. 표면에 토큰을 줍니다. 반경 · 깊이 · 색 · 그림자를 토큰에서 생성된 클래스와 변수로만 정합니다.
    - 규칙: `docs/ai/RULES.md` 1절 · 3절 · 4절, `docs/ai/HARNESS-CONTRACT.md` 1절 3번
3. 경계선의 소유자를 정하고 선을 긋습니다. 외곽 컨테이너의 패딩과 구분선의 양끝 밀착도 이 단계에서 맞춥니다.
    - 규칙: `docs/ai/RULES.md` 4절, `docs/patterns/layouts-and-states.md` 4절
    - 함정: '선 · 테두리 · 상태 표현'
4. 바 · 헤더 · 고정 크롬을 맞춥니다. 높이, 고정 여부, 셀 묶음, 말단 선을 봅니다.
    - 규칙: `docs/ai/RULES.md` 5절, `docs/patterns/layouts-and-states.md` 2절
    - 함정: '바 · 고정 크롬 · 스크롤'
5. 같은 행에 놓인 컨트롤의 높이와 글자 · 아이콘 정렬을 맞춥니다.
    - 규칙: `docs/ai/RULES.md` 5절, `docs/components/forms-and-actions.md`의 공통 불변식
    - 함정: '레이아웃 · 반응형'
6. 상태를 채웁니다. 데이터를 불러오는 블록마다 로딩 · 오류 · 빈 상태 · 결과를 두고, 모든 컨트롤에 실제 동작을 연결합니다.
    - 규칙: `docs/patterns/layouts-and-states.md` 3절, `docs/ai/RULES.md` 7절, `docs/ai/HARNESS-CONTRACT.md` 1절 3번
7. 반응형 전 구간을 맞춥니다. `380px`부터 `3840px`까지 넘침, 줄바꿈, 빈 공간을 봅니다.
    - 규칙: `docs/ai/RULES.md` 6절
    - 함정: '레이아웃 · 반응형', '타이포그래피 · 한글 줄바꿈 · 말줄임'
8. 쓰기 방향을 맞춥니다. 한쪽 여백 · 선 · 배치를 논리 방향으로 씁니다.
    - 규칙: `docs/ai/RULES.md` 4절의 쓰기 방향 항목과 그 아래 결정 대기 목록
    - 함정: '쓰기 방향'
9. 글자와 숫자를 맞춥니다. 크기, 굵기, 고정폭 글꼴의 쓰임새, 숫자 표시를 봅니다.
    - 규칙: `docs/ai/RULES.md` 2절
    - 함정: '타이포그래피 · 한글 줄바꿈 · 말줄임'
10. 접근성 이름, 포커스 표시, 터치 영역을 맞춥니다.
    - 규칙: `docs/ai/RULES.md` 4절(포커스 표시) · 7절
    - 함정: '접근성 이름 · 역할 · 포커스', '터치 영역'
11. 떠 있는 표면을 쓰면 그림자, 뷰포트 안 배치, 포커스 복귀를 맞춥니다.
    - 규칙: `docs/ai/RULES.md` 4절 · 6절 · 7절, `docs/components/overlays-and-feedback.md`
    - 함정: '오버레이 · 하이드레이션'
12. 모션을 맞춥니다.
    - 규칙: `docs/ai/RULES.md` 5절의 마이크로 모션 항목
    - 함정: '바 · 고정 크롬 · 스크롤'(JS 로 스크롤할 때)
13. E2E 가 기대는 `data-slot`과 접근성 이름을 유지합니다. 바꿔야 하면 지원 모듈과 스펙을 함께 고칩니다.
    - 규칙: `docs/ai/RULES.md` 9절

## 5. 확인

`sharpening-extend`에서 넘어와 2절 ~ 4절을 따른 경우에는 이 절을 건너뛰고 그 skill 의 '마무리' 절로 돌아갑니다.

1. `sharpening-review`의 '기계 검사 먼저' · '규칙 대조' · '함정 대조' 절로 바꾼 파일을 스스로 점검합니다. 보고는 만들지 않고, 위반이 나오면 4절의 해당 단계로 돌아가 고칩니다.
2. 화면 · 떠 있는 표면 · 같은 행 컨트롤 묶음을 새로 뒀으면 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.5절의 등록 지점을 확인합니다. 등록되지 않은 대상은 스펙이 검증하지 않습니다(`docs/ai/PITFALLS.md` 3절 E-06).
3. `sharpening-verify`로 넘겨 `docs/ai/HARNESS-CONTRACT.md` 1절 4번의 검증 게이트를 실행합니다. 화면을 재야 아는 항목(이중 보더, 같은 행 높이, 넘침)은 이 게이트의 E2E 가 잽니다.
4. 2파일 · 2스텝 이상인 작업이면 `docs/PROCESS.md`의 체크리스트를 갱신합니다.

## 6. 하지 않는 것

- 생성 파일을 손으로 고치지 않습니다. 토큰 생성 파일과 컴포넌트 문서 생성물의 목록과 생성 명령은 `docs/ai/HARNESS-CONTRACT.md` 1절 3번에 있습니다.
- 이 저장소 안에서 `shadcn add`를 실행하지 않습니다. 이유는 `docs/ai/EXTENDING-SHADCN.md`의 '`packages/shadcn/components.json`의 역할과 CLI 사용법' 절에 있습니다.
- 토큰 값을 바꾸지 않습니다. 컴포넌트 코드에 색이나 치수 값을 직접 적어 토큰을 건너뛰지도 않습니다(`docs/ai/RULES.md` 3절, `docs/ai/HARNESS-CONTRACT.md` 1절 3번). 새 값이 필요하면 `sharpening-extend`로 넘깁니다.
- 결정 대기 영역을 임의로 바꾸지 않습니다. 목록은 `docs/ai/RULES.md` 4절의 '결정 대기(바꾸지 않음)' 항목과 두께 예외 항목, `docs/ai/PITFALLS.md` 5절에 있습니다.
- 아무 동작도 하지 않는 필터 · 버튼 · 단축키 라벨을 두지 않습니다(`docs/ai/HARNESS-CONTRACT.md` 1절 3번).
- E2E 전용 `data-*` 속성을 앱에 늘리지 않습니다(`docs/ai/RULES.md` 9절).
- 실행하지 않은 검사를 통과했다고 쓰지 않습니다(`docs/ai/PITFALLS.md` 3절 E-14). 검증 결과는 `sharpening-verify`에서 보고합니다.
- 여러 에이전트가 같은 작업 트리에서 일하면 `docs/ai/PITFALLS.md` 4절 D-11의 파일 소유권과 빌드 · Playwright 동시 실행 제한을 따릅니다.
