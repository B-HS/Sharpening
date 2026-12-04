# Trace — 스팬 이름 글자 아랫부분 잘림, 행 높이 소수, 헤더 단위 대문자화

## 대상 파일

- `packages/shadcn/components/trace.tsx`
- 소비처: `apps/showcase/src/features/ai-workbench/agent-session-panel.client.tsx`(`Trace`, `border-x-0 border-b-0`)

## 증상

- 스팬 이름(`config.load`, `POST /deployments`, `retry.backoff`)의 `g`, `p`, `y` 같은 내려쓰는 글자 아랫부분이 `1px` 잘려 보였습니다.
- 스팬 행 높이가 `32.61px`, 헤더 행이 `28.61px`, 마지막 행이 `31.61px`로 소수였습니다. 행마다 테두리가 반올림되어 줄 간격이 `32`와 `33`으로 갈릴 수 있습니다.
- 헤더에 `Timeline (480MS)`로 단위가 대문자로 나왔습니다.
- 이름이 길어도 말줄임이 되지 않고 잘리기만 했습니다.

## 재현

1. `/components/trace`를 열고 첫 스팬 행의 `[data-slot='marker']`를 측정합니다.
2. 루트 `Marker`는 `clientHeight` `11`, `scrollHeight` `12`, `overflow` `hidden`입니다. 행 높이는 `[28.61, 32.61, ...]`입니다.

## 원인

- 이름을 `Marker`에 `className='truncate'`로 그렸습니다. `Marker`는 `inline-flex leading-none`이라 줄 높이가 글자 크기 `11px`이고, `truncate`의 `overflow: hidden`이 그 높이에서 내려쓰는 글자를 자릅니다. 또 플렉스 컨테이너에는 `text-overflow`가 적용되지 않고 라벨 자식은 줄어들지 않아 말줄임도 일어나지 않았습니다.
- 행 높이를 `py-2`와 상속된 줄 높이(`1.5`)로 정해 `11px × 1.5 = 16.5px`가 쌓여 소수가 되었습니다.
- 헤더 전체가 `uppercase`라 단위 `ms`도 대문자가 되었습니다.

## 해결

- 이름 앞 점을 `Marker` 대신 `size-1.5` 사각형(`DOT_CLASS`)으로 직접 그리고, 이름은 `min-w-0 truncate leading-4` 자식에 둡니다. 줄 높이 `16px`이라 아랫부분이 잘리지 않고 말줄임도 동작합니다. 이 컴포넌트는 더는 `Marker`를 가져오지 않습니다.
- 헤더는 `h-7`, 스팬 행은 `h-8`로 높이를 정수로 고정합니다(`leading-4`, `py` 제거).
- 헤더의 `(<n>ms)`는 `normal-case`, 헤더 숫자에는 `tabular-nums`를 줍니다.

## 적용 시점

- `truncate`(`overflow: hidden`)를 줄 높이가 글자 크기와 같은 요소(`leading-none`)에 붙이지 않습니다. 말줄임은 `min-w-0`인 블록 자식에 줍니다.
- 행 높이를 글자 줄 높이 곱 패딩으로 정하지 않고 `h-*` 토큰으로 고정합니다.
- `ai-workbench`의 Trace 행 높이가 `32.61`에서 `32`로 줄어 해당 화면 시각 스냅샷은 갱신이 필요합니다.
