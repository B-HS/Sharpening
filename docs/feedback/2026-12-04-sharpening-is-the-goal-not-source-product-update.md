# 현재 목적은 Sharpening 자체이며 원본 프로덕트 갱신이 아님

## 지적 내용

ROADMAP Phase 6 · 8 · 9를 마친 뒤 다음 행동으로 Phase 7(원본 3개 프로덕트 역이식)의 진행 방식을 물었고, 추천안으로 `bblog`부터 새 브랜치에서 역이식하는 방안을 제시했습니다. 이에 대해 2026-12-04에 "지금 목적은 sharpening이지 bblog를 업데이트하는 게 아니다"라는 교정을 받았습니다.

## 원인

- `docs/ROADMAP.md`(현재 `docs/history/2026-12-04-roadmap-phase-6-8-9.md`)에 Phase 7이 적혀 있다는 사실만으로 그것을 당연한 다음 단계로 취급했습니다. 로드맵 항목이 지금 해야 할 일인지, 이 저장소의 목적에 맞는지는 따로 판단하지 않았습니다.
- Phase 7을 보류한 이유를 "다른 저장소의 배포 브랜치를 수정하는 위험" 한 가지로만 분류했습니다. 위험이 해소되면 진행할 일로 전제했기 때문에, 문서 전반(`ROADMAP.md`, `HANDOFF.md`, `acknowledge`)에도 "다음 단계, 사용자 확인 대기"라고 적었습니다.
- 그 결과 Sharpening 안에 남은 일(소비자 시뮬레이션 검증, E2E 범위 확장, 미해결 결함)보다 저장소 밖의 일을 먼저 제안했습니다.

## 교정 방법

- Phase 7은 "현재 범위 밖 보류"로 표기하고, 사용자가 명시적으로 지시하기 전에는 다음 단계 후보로 제안하지 않습니다.
- 원본 저장소(`bblog`, `image-crop-scanner`, `R-BMS`, `scrollbar-toc`)는 근거를 확인하는 읽기 전용 참고 자료로만 다룹니다.
- 다음 작업 후보는 Sharpening 저장소 안에서 끝나는 일로만 구성합니다. 소비자 관점 검증이 필요하면 원본 프로덕트가 아니라 스크래치 프로젝트나 저장소 안의 예제 앱으로 합니다.
- `docs/ROADMAP.md`(현재 `docs/history/2026-12-04-roadmap-phase-6-8-9.md`), `docs/HANDOFF.md`(재개 프롬프트 포함), `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`, `docs/PROCESS.md`, `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`의 해당 서술을 고쳤습니다.

## 적용 시점

- 로드맵이나 핸드오프 문서에서 다음 작업을 고를 때 항상 적용합니다. 항목이 문서에 있다는 것과 지금 해야 한다는 것을 구분하고, 저장소 밖을 수정하는 항목은 후보에서 제외합니다.
- 작업을 마치고 다음 행동을 제안할 때 적용합니다.

## 규칙 승격 후보

- 후보 대상: `docs/HANDOFF.md` 재개 프롬프트와 `docs/ROADMAP.md`(현재 `docs/history/2026-12-04-roadmap-phase-6-8-9.md`) Phase 7 절에 반영 완료.
