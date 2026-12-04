# MediaImage — 실패 플레이스홀더의 자체 테두리가 LogFeed 썸네일 테두리와 겹쳐 2px 가 되던 문제

## 대상 파일

- `packages/shadcn/components/media-image.tsx` (실패 플레이스홀더)
- 영향 사용처: `packages/shadcn/components/log-feed.tsx`(첨부 썸네일 버튼 `border border-border` 안의 `MediaImage`, `containerClassName='h-24 w-32'`)
- 영향 없음(이미 `containerClassName` 에 테두리를 줌): `image-lightbox.tsx`, `markdown.tsx`, `apps/showcase/src/widgets/tech-blog/tech-blog.tsx`, `media-image-demo.tsx`

## 증상

- `LogFeed` 첨부 이미지가 불러오기에 실패하면 썸네일 버튼의 `1px` 테두리 바로 안쪽에 플레이스홀더의 `1px` 테두리가 붙어 `2px` 이중선이 됩니다. 성공 상태에서는 선이 하나입니다.

## 재현

1. 수정 전 빌드에서 `/components/log-feed` 를 1440 으로 열고, 첫 첨부 썸네일의 `img.src` 를 `data:,` 로 바꿔 불러오기 실패를 일으킵니다(`data:,` 는 네트워크 요청 없이 곧바로 `error` 가 납니다).
2. 썸네일이 실패 플레이스홀더(`role='img'`)로 바뀐 뒤 측정: 버튼 `border-top-width` `1px`(상단 y `563.36`), 플레이스홀더 `border-top-width` `1px`(상단 y `564.36`). 두 선이 붙어 `2px` 이 됩니다.

## 원인

- 성공 상태의 컨테이너(`relative overflow-hidden bg-muted/30`)는 테두리가 없고 실패 플레이스홀더만 `border border-border` 를 기본으로 가졌습니다. 같은 `containerClassName` 을 받는데 상태에 따라 상자 장식이 달라, 테두리를 가진 부모 안에서는 실패 상태에서만 선이 겹쳤습니다.

## 해결

- 실패 플레이스홀더의 기본 `border border-border` 를 지웠습니다. 테두리는 두 상태 모두 `containerClassName` 으로만 정해집니다.
- 이미 `containerClassName` 에 `border border-border` 를 주는 사용처는 실패 상태 모양이 그대로이고, `LogFeed` 썸네일은 버튼 테두리 한 줄만 남습니다. 테두리를 주지 않은 외부 소비자의 실패 상태는 `bg-muted/40` 면에 아이콘과 문구로 보입니다.
- 내용 파일 `apps/showcase/src/entities/component-doc/content/media-image.ts` 의 설명과 사용 지침을 바꿨습니다.

## 적용 시점

- 로딩 · 성공 · 실패처럼 같은 자리를 번갈아 차지하는 상태는 같은 상자 장식(테두리 · 크기)을 공유하고, 장식은 사용처가 주는 클래스 한 곳에서만 정합니다.
