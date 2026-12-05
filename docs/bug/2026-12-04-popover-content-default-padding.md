# Popover — `PopoverContent` 기본 바깥 패딩이 불변식과 달랐던 문제

## 대상 파일

- `packages/shadcn/components/popover.tsx` (`PopoverContent` 기본 클래스)
- 데모 · 문서: `apps/showcase/src/features/component-demo/popover-demo.client.tsx`, `apps/showcase/src/entities/component-doc/content/popover.ts`

## 증상

- `AGENTS.md` 디자인 불변식은 외곽 카드 · 패널(`Card`, `article`, 인스펙터, `PopoverContent`)에 바깥 패딩을 두지 않는다(`p-0`)고 이름까지 들어 정합니다. 그런데 `PopoverContent`의 기본 클래스에 `p-3`이 있었습니다.
- 그래서 사용처마다 `className='p-0'`으로 덮어써야 했고(`date-picker.tsx`, `combobox.tsx`, `article-filter.tsx`, `features/ai-workbench/workbench-toolbar.client.tsx` 네 곳 모두), 빠뜨리면 헤더 · 푸터 구분선이 좌우 끝에서 `12px`씩 떨어졌습니다.

## 재현

1. 수정 전 빌드에서 `/components/popover`를 열고 정렬 예시의 `start`를 누릅니다.
2. `[data-slot='popover-content']`의 계산 `padding`이 `12px`입니다.

## 원인

- `Card`는 바깥 패딩 없이 `CardHeader` · `CardContent` · `CardFooter`가 각자 패딩을 갖는데, `PopoverContent`는 shadcn 기본값(`p-4`)을 줄이기만 하고 무패딩 원칙을 따르지 않았습니다.

## 해결

- `PopoverContent` 기본 클래스에서 `p-3`을 뺐습니다. 표면은 바깥 패딩이 없고, 영역이 나뉘지 않는 짧은 내용은 사용처가 `className='p-3'`으로 패딩을 줍니다.
- 기존 사용처 네 곳은 이미 `p-0`이라 화면이 바뀌지 않습니다. 데모는 정렬 예시에 `p-3`을 주고, 구분선 패널 예시의 `p-0`을 지웠습니다.
- 패키지를 쓰는 외부 앱에서는 기본 패딩에 기대던 팝오버의 내용이 테두리에 붙습니다. `CHANGELOG.md` `[Unreleased]` '변경'에 마이그레이션(`className="p-3"`)과 함께 기록했습니다.

## 적용 시점

- 표면 컴포넌트를 새로 감쌀 때 바깥 패딩을 기본값으로 두지 않습니다. 짧은 내용용 패딩은 사용처가 줍니다.
- `HoverCardContent`는 아직 `p-3`입니다. 불변식이 이름으로 들지 않아 이번에는 바꾸지 않았습니다.
