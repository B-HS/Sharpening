# HoverCard — `HoverCardContent` 기본 바깥 패딩이 불변식과 달랐던 문제

## 대상 파일

- `packages/shadcn/components/hover-card.tsx` (`HoverCardContent` 기본 클래스)
- 사용처: `apps/showcase/src/features/component-demo/hover-card-demo.tsx`, `apps/showcase/src/features/media-studio/scanner-studio.client.tsx`, `apps/showcase/src/widgets/ai-workbench/ai-workbench.tsx`
- 문서: `apps/showcase/src/entities/component-doc/content/hover-card.ts`
- 앞선 기록: `docs/bug/2026-12-04-popover-content-default-padding.md`

## 증상

- `AGENTS.md`의 "외곽 카드 · 패널에는 바깥 패딩을 두지 않고(`p-0`) 내부 영역별로 패딩을 준다"는 불변식에 맞춰 `PopoverContent`는 기본 `p-3`을 뺐는데, 같은 종류의 표면인 `HoverCardContent`에는 `p-3`이 남아 있었습니다.
- 구분선이 있는 내용(`/components/hover-card`의 구성원 미리보기)은 사용처가 `className='p-0'`으로 덮어써야 했고, 빠뜨리면 구분선이 좌우 끝에서 `12px`씩 떨어집니다.

## 재현

1. 수정 전 빌드에서 `/components/hover-card`의 커밋 해시에 포인터를 올립니다.
2. `[data-slot='hover-card-content']`의 계산 `padding`이 `12px`입니다.

## 원인

- `PopoverContent`를 고칠 때 불변식이 이름으로 든 표면만 바꾸고 `HoverCardContent`는 남겼습니다.

## 해결

- `HoverCardContent` 기본 클래스에서 `p-3`을 뺐습니다. 영역이 나뉘지 않는 짧은 내용은 사용처가 `className='p-3'`으로 패딩을 줍니다(`PopoverContent`와 같은 방식).
- 사용처: 데모의 구분선 예시에서 `p-0`을 지웠고, 짧은 내용 세 곳(데모의 커밋 미리보기, `/examples/media-studio`의 `프로파일 ICC`, `/examples/ai-workbench`의 `모델 정보`)에 `p-3`을 줬습니다. 화면은 바뀌지 않습니다.
- 패키지를 쓰는 외부 앱에서는 기본 패딩에 기대던 호버 카드의 내용이 테두리에 붙습니다. `CHANGELOG.md` `[Unreleased]` '변경'에 마이그레이션(`className="p-3"`)과 함께 기록했습니다.

## 회귀 테스트 (2026-12-05 공통 다듬기에서 추가)

- `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts`의 `HoverCardContent 는 기본 바깥 패딩이 0 이라 첫 구역의 아래 선이 표면 테두리 안쪽 좌우 끝에 닿는다`: `/components/hover-card`에서 구성원 미리보기를 열어 계산 `padding`이 `0px`이고, 첫 구역(`border-b` `1px`)의 좌우가 표면 테두리 안쪽(`left + 1`, `right - 1`)과 같은지 잽니다. 수정 뒤에 만든 단언이라 수정 전 빌드로 실패를 확인하지는 않았습니다.

## 적용 시점

- 표면 컴포넌트(`PopoverContent`, `HoverCardContent`)에는 바깥 패딩 기본값을 두지 않습니다.
