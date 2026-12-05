# RTL 논리 방향 변환 — 검증 항목과 테스트 부채

`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 결정 1 ~ 3 적용 뒤의 검증 기록입니다. 측정 결과는 `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`의 '확인 (통합 단계, macOS Chromium 프로덕션 빌드)' 절에 있습니다.

## 1. 검증 항목

- [x] LTR 계산값 불변: 수정 전 · 후 빌드의 요소별 상자와 계산값 비교(라우트 9개 + 컴포넌트 문서 81종, 폭 4개). 기대: 스타일 차이 `0`건.
- [x] LTR 기준 이미지: 전체 E2E(`@visual` 포함)에서 클래스 변환으로 바뀐 기준 이미지는 `0`건입니다. 갱신한 36건은 내용 파일 문구 변경(`Alert` · `MessageScroller` 요약이 바뀌어 `/` · `/examples`(`2560` · `3840`), `/components`(`3840`) 카드 글이 달라짐, `Dialog` 설명과 버전 히스토리가 길어져 `/components/dialog` 첫 화면의 `ScrollbarToc` 인디케이터 위치가 달라짐) 때문이며, 수정 전 · 후 기준 이미지의 차이 영역을 잘라 글 외의 변화가 없음을 확인했습니다.
- [x] RTL 거울 배치: `apps/showcase/e2e/geometry/rtl-logical-direction.e2e.ts` 43건(`380` · `1440`, 후속 모바일 토스트 좌우 여백 1건 포함). 기대: 한쪽에 붙은 컨트롤 · 밀린 여백 · 줄 끝 정렬 · `4px` 강조선 · 닫기 버튼과 머리글 패딩 · 메뉴 표시와 단축키가 LTR 거울 값과 같음, 토스트 화면 쪽은 그대로. 비교는 붙은 쪽(시작 쪽 또는 끝 쪽) 간격 · 폭 · 위쪽 간격으로 합니다. 맞은편 간격은 부모 폭의 소수 자리 때문에 LTR 과 RTL 에서 `1/64px`(레이아웃 단위 하나) 달라질 수 있고, Linux CI 글꼴에서 실제로 달라졌습니다.
- [x] 수정 전 빌드에서 위 E2E 가 실패함(41건 실패, 화면 쪽 유지 1건은 원래 통과).

## 2. 테스트 부채

1. `NavigationMenuContent` RTL 보정
    - 재현 조건: Radix 방향 컨텍스트가 `rtl`인 화면에서 화면 끝 항목의 드롭다운을 엶.
    - 생략 이유: 콘텐츠의 `dir` 속성은 Radix 컨텍스트 값이라 무대나 `html`의 `dir`만 바꿔서는 RTL 을 만들 수 없고, 쇼케이스에 `DirectionProvider` 아래 `NavigationMenu`가 없습니다. 통합 단계에서 `dir` 속성 쓰기를 가로채 측정만 했습니다(`1440` 오른쪽 끝 정렬, `320` 왼쪽 `8px`).
    - 남은 위험: 보정 식의 RTL 분기(`clientWidth - rect.right`)가 회귀해도 E2E 가 잡지 못합니다.
    - 실행이 필요해지는 시점: `/components/direction` 데모에 `NavigationMenu`를 두거나 `DirectionProvider` 무대를 만들 때.
2. 모바일 RTL 토스트 배치(해소: 2026-12-05 후속 사용자 결정 2에 따라 `Toaster`가 `600px` 이하 RTL 목록의 `right`를 `--mobile-offset-right`로 맞춰 양쪽 `16px`이 됐습니다. `rtl-logical-direction.e2e.ts`의 `mobile-380x812` 토스트 좌우 여백 단언이 고정하며 수정 전 빌드에서는 왼쪽 `8px` · 오른쪽 `24px`로 실패합니다. 원인과 해결은 `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`의 '후속 수정 — 모바일 RTL 토스트 좌우 여백')
    - 재현 조건: 폭 `600px` 이하, `html` `dir='rtl'`에서 토스트를 띄움.
    - 생략 이유: sonner 의 RTL 모바일 규칙 때문에 토스트가 왼쪽 `8px` · 오른쪽 `24px`에 놓이며, 이번 변경 전에도 같습니다. 정책(대칭 `16px`으로 맞출지)이 정해지지 않아 E2E 는 모바일에서 화면 쪽을 단언하지 않습니다.
    - 남은 위험: 모바일 RTL 토스트의 좌우 여백이 대칭이 아닙니다.
    - 실행이 필요해지는 시점: RTL 을 정식 지원 대상으로 정할 때.
3. LTR 계산값 비교 하니스
    - 생략 이유: 수정 전 빌드를 함께 띄워야 해서 저장소 E2E 로 두지 않았습니다(`/private/tmp/claude-501/s/266993026106/scratchpad/rtl-integrate/verify/ltr-identity.verify.ts`, 세션 임시 경로라 저장소에 보존하지 않음).
    - 남은 위험: 다음 물리 → 논리 변환에서 LTR 동일성은 기준 이미지가 덮는 화면만 자동으로 확인됩니다.
    - 실행이 필요해지는 시점: 기준 이미지가 없는 화면의 클래스를 다시 일괄 변환할 때.
