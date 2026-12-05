import type { ArticleCategoryOption, ArticleTagOption } from '@shared/ui/article-filter'
import type { CommentEntry } from '@shared/ui/comment-thread'
import type { LightboxImageItem } from '@shared/ui/image-lightbox'
import type { LogFeedEntry } from '@shared/ui/log-feed'
import type { BlogPostRecord, BlogSeriesCard } from '@entities/blog/blog.type'

const createSvgPreviewDataUri = (title: string, subtitle: string, accent: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" fill="#141416"/><rect x="24" y="24" width="752" height="402" fill="none" stroke="#2c2c30" stroke-width="2"/><rect x="24" y="24" width="120" height="4" fill="${accent}"/><text x="48" y="190" fill="#f4f4f5" font-family="monospace" font-size="28" font-weight="600">${title}</text><text x="48" y="232" fill="#a1a1aa" font-family="monospace" font-size="16">${subtitle}</text><text x="48" y="396" fill="#71717a" font-family="monospace" font-size="12">SHARPENING · 0PX STRUCTURE · 1PX HAIRLINE</text></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const BLOG_CATEGORIES: readonly ArticleCategoryOption[] = [
    { id: 'architecture', label: '아키텍처', count: 4 },
    { id: 'design-system', label: '디자인 시스템', count: 3 },
    { id: 'performance', label: '성능·물리', count: 2 },
    { id: 'nextjs', label: 'Next.js RSC', count: 2 },
] as const

export const BLOG_TAGS: readonly ArticleTagOption[] = [
    { id: 'rsc', label: 'rsc' },
    { id: 'virtual-scroll', label: 'virtual-scroll' },
    { id: 'markdown', label: 'markdown' },
    { id: 'scrollbar-toc', label: 'scrollbar-toc' },
    { id: 'oklch', label: 'oklch' },
    { id: 'hairline', label: 'hairline' },
] as const

export const BLOG_SERIES_CARDS: readonly BlogSeriesCard[] = [
    { id: 's-01', index: '01', title: '초저반경 1px 헤어라인 설계', topic: 'DESIGN', postCount: 6, updatedAt: '2026-12-03' },
    { id: 's-02', index: '02', title: '2D 관성 물리 VirtualScroll 엔진', topic: 'PHYSICS', postCount: 4, updatedAt: '2026-12-02' },
    { id: 's-03', index: '03', title: 'Next.js 16 App Router RSC 경계', topic: 'NEXTJS', postCount: 8, updatedAt: '2026-11-29' },
    { id: 's-04', index: '04', title: 'contentEditable Undo/Redo 디바운스', topic: 'EDITOR', postCount: 5, updatedAt: '2026-11-25' },
    { id: 's-05', index: '05', title: 'OKLCH 3단 깊이 토큰 파이프라인', topic: 'TOKENS', postCount: 3, updatedAt: '2026-11-21' },
    { id: 's-06', index: '06', title: 'Scrollbar-TOC 동적 헤딩 추적', topic: 'TOC', postCount: 2, updatedAt: '2026-11-18' },
    { id: 's-07', index: '07', title: '380px ~ 3840px UHD 밀도 전략', topic: 'LAYOUT', postCount: 4, updatedAt: '2026-11-15' },
    { id: 's-08', index: '08', title: 'AI 하네스 드리프트 차단 계약', topic: 'AI-OPS', postCount: 5, updatedAt: '2026-11-11' },
] as const

export const BLOG_POSTS: readonly BlogPostRecord[] = [
    {
        id: 'post-01',
        title: 'bblog · scrollbar-toc 컴포넌트를 Sharpening 1px 헤어라인 시스템으로 통합한 기록',
        categoryId: 'design-system',
        categoryLabel: '디자인 시스템',
        updatedAt: '2026-12-03',
        readTimeLabel: '6 min',
        excerpt: 'Editor, 동기 SSR Markdown, 2D 관성 물리 VirtualScroll, ScrollbarToc을 0px/2px 불변식으로 재구축했습니다.',
        tags: ['markdown', 'scrollbar-toc', 'hairline'],
        isNotice: true,
    },
    {
        id: 'post-02',
        title: 'RAF 기반 60/120fps 가로 스와이프 물리 엔진과 무리렌더 VirtualScroll',
        categoryId: 'performance',
        categoryLabel: '성능·물리',
        updatedAt: '2026-12-02',
        readTimeLabel: '8 min',
        excerpt: '모바일 네이티브 터치는 그대로 살리고 마우스 환경에는 드래그 관성 스와이프와 휠 가로 변환을 적용한 구조입니다.',
        tags: ['virtual-scroll', 'hairline'],
    },
    {
        id: 'post-03',
        title: 'Next.js 16에서 Server Component Markdown과 data-scroll-behavior="smooth" 정리',
        categoryId: 'nextjs',
        categoryLabel: 'Next.js RSC',
        updatedAt: '2026-11-30',
        readTimeLabel: '5 min',
        excerpt: '클라이언트 useEffect 파싱 지연을 없애 첫 바이트부터 헤딩 ID와 코드 블록을 서버에서 직렬화하는 패턴입니다.',
        tags: ['rsc', 'markdown'],
    },
    {
        id: 'post-04',
        title: '2단 헤더와 좌측 사이드바 헤더 높이를 40px(h-sub-bar)로 맞추는 직교 그리드 원칙',
        categoryId: 'architecture',
        categoryLabel: '아키텍처',
        updatedAt: '2026-11-28',
        readTimeLabel: '4 min',
        excerpt: '상단 바의 border-y 1px 스크롤 트랩 원인을 분석하고 수직·수평 헤어라인이 단차 없이 교차하는 토큰을 정립했습니다.',
        tags: ['hairline', 'oklch'],
    },
    {
        id: 'post-05',
        title: 'contentEditable 마크다운 에디터에서 IME 조합 안전성과 Undo 플러시 구현하기',
        categoryId: 'architecture',
        categoryLabel: '아키텍처',
        updatedAt: '2026-11-24',
        readTimeLabel: '7 min',
        excerpt: '100ms 디바운스 히스토리에서 Undo 직전 미기록 텍스트가 유실되던 버그를 플러시 단계로 해결했습니다.',
        tags: ['markdown', 'rsc'],
    },
    {
        id: 'post-06',
        title: 'OKLCH 3단 깊이(sidebar · background · card)로 그림자 없는 위계 만들기',
        categoryId: 'design-system',
        categoryLabel: '디자인 시스템',
        updatedAt: '2026-11-20',
        readTimeLabel: '5 min',
        excerpt: 'Neutral과 Warm 두 팔레트에서 다크·라이트 전환 시에도 동일한 1px 경계 대비를 유지하는 방법을 정리합니다.',
        tags: ['oklch', 'hairline'],
    },
    {
        id: 'post-07',
        title: 'scrollbar-toc 패키지를 ResizeObserver·MutationObserver와 결합해 동적 문서 추적하기',
        categoryId: 'performance',
        categoryLabel: '성능·물리',
        updatedAt: '2026-11-17',
        readTimeLabel: '4 min',
        excerpt: '마크다운 본문이 실시간으로 변해도 우측 목차 인디케이터 좌표가 틀어지지 않도록 자동 재계산합니다.',
        tags: ['scrollbar-toc', 'virtual-scroll'],
    },
    {
        id: 'post-08',
        title: 'FSD 1파일 1컴포넌트와 최소 CSR 리프 분리로 번들 크기 줄이기',
        categoryId: 'nextjs',
        categoryLabel: 'Next.js RSC',
        updatedAt: '2026-11-12',
        readTimeLabel: '6 min',
        excerpt: 'widgets 레이어를 순수 Server Component로 유지하고 features/*.client.tsx 리프만 클라이언트 경계로 둡니다.',
        tags: ['rsc'],
    },
] as const

export const INITIAL_ARTICLE_MARKDOWN = `# Sharpening 에디토리얼 · 스크롤 아키텍처

Sharpening v0.2는 **R-BMS**, **image-crop-scanner**, **bblog**, **scrollbar-toc** 네 가지 원본 프로젝트의 검증된 패턴을 단일 토큰과 \`1px\` 헤어라인 격자 위에 통합했습니다.

> [!IMPORTANT]
> 2단 헤더 구조에서 좌측에 \`Sidebar\`가 존재할 때는 좌측 사이드바 헤더와 우측 보조 헤더 모두 \`h-sub-bar\`(40px)를 사용해 수평·수직 경계선이 단차 없는 직교 십자(+)를 이루어야 합니다.

## 1. 2D 관성 물리 VirtualScroll 엔진

모바일 터치 환경에서는 브라우저 네이티브 가로·세로 스크롤을 그대로 통과시키고, 마우스 환경에서는 \`requestAnimationFrame\` 기반 지수 마찰 감쇠 물리로 드래그 스와이프와 휠 가로 변환을 처리합니다.

\`\`\`ts title="virtual-scroll-physics.ts"
export const stepInertiaFrame = (
    position: number,
    velocityPxPerMs: number,
    dtMs: number,
    minBound: number,
    maxBound: number,
    frictionPerFrame = 0.94,
) => {
    const nextPos = Math.max(minBound, Math.min(maxBound, position + velocityPxPerMs * dtMs))
    const nextVelocity = velocityPxPerMs * Math.pow(frictionPerFrame, dtMs / 16.667)
    return { position: nextPos, velocityPxPerMs: nextVelocity }
}
\`\`\`

### 1.1 핵심 최적화 지표

| 항목 | 기존 구현 | Sharpening 고도화 | 비고 |
| :--- | :--- | ---: | :--- |
| 스크롤 중 React 리렌더 | 프레임당 1회 | 0회 | DOM Ref transform 직접 갱신 |
| 가로 마우스 스와이프 | 미지원 | 60/120fps 관성 | 4px 데드존 및 클릭 오작동 차단 |
| 스크롤바 상시 표시 | 고정 숨김 | \`alwaysVisible\` | 가로·세로 개별 제어 가능 |
| Markdown SSR 렌더링 | 클라이언트 useEffect | 100% 동기 RSC | 첫 바이트부터 헤딩 ID 존재 |

## 2. 마크다운 에디터와 검증 체크리스트

- [x] 최대 500단계 Undo/Redo 히스토리 및 100ms 디바운스 플러시
- [x] 한국어 IME 조합 안전성 및 단축키(<kbd>Ctrl+B</kbd>, <kbd>Ctrl+I</kbd>, <kbd>Ctrl+U</kbd>, <kbd>Ctrl+D</kbd>)
- [x] \`scrollbar-toc\` 기반 우측 뷰포트 목차 레일 자동 재계산
- [x] \`data-scroll-behavior="smooth"\` 적용으로 Next.js 16 경고 제거

## 3. 마이크로 모션과 접근성

모든 포털 오버레이(\`Dialog\`, \`Sheet\`, \`Drawer\`, \`Popover\`, \`DropdownMenu\`, \`Tooltip\`)와 펼침 컴포넌트(\`Accordion\`, \`Collapsible\`)는 \`120ms ~ 180ms\` 구간에서 <u>과도한 탄성 없이</u> 빠르게 반응하며 \`prefers-reduced-motion: reduce\` 환경에서는 즉시 정지합니다.`

export const INITIAL_BLOG_COMMENTS: readonly CommentEntry[] = [
    {
        id: 'cmt-1',
        userId: 'user-owner',
        userName: 'Hyunseok Byun',
        body: '우측 scrollbar-toc 레일에 마우스를 올리면 모든 헤딩이 168px 직각 패널로 펼쳐지고 클릭 시 헤더 높이만큼 오프셋을 두고 이동합니다.',
        createdAtLabel: '2026-12-03 19:40',
    },
    {
        id: 'cmt-2',
        userId: 'user-reviewer',
        userName: 'Design Ops',
        body: '상단 시리즈 레일에서 마우스 드래그 스와이프와 휠 가로 스크롤이 모두 부드럽게 동작하며 경계에서는 문서 세로 스크롤로 자연스럽게 넘어갑니다.',
        createdAtLabel: '2026-12-03 19:45',
    },
    {
        id: 'cmt-3',
        userId: 'user-guest',
        userName: 'External Reviewer',
        body: '비공개 검토 메모입니다.',
        createdAtLabel: '2026-12-03 19:48',
        isSecret: true,
    },
] as const

export const SAMPLE_LIGHTBOX_IMAGES: readonly LightboxImageItem[] = [
    {
        id: 'img-grid',
        url: createSvgPreviewDataUri('ORTHOGONAL 1PX GRID', 'Header 44px + Sub-Bar 40px + Sidebar 256px', '#ea580c'),
        alt: '직교 1px 헤어라인 격자 다이어그램',
        caption: '2단 헤더와 좌측 사이드바 헤더 40px 정렬 다이어그램',
    },
    {
        id: 'img-physics',
        url: createSvgPreviewDataUri('VIRTUAL SCROLL 2D', 'RAF Inertia · Friction 0.94 · Zero React Re-render', '#22c55e'),
        alt: '2D 가상 스크롤 물리 다이어그램',
        caption: '마우스 스와이프 관성 감쇠 및 휠 가로 변환 파이프라인',
    },
] as const

export const INITIAL_LOG_FEED_ENTRIES: readonly LogFeedEntry[] = [
    {
        id: 'log-1',
        authorName: 'Hyunseok Byun',
        createdAtLabel: '2026. 12. 03 19:52:10',
        body: 'ThemeBar의 border-y와 overflow-x-auto 조합으로 발생하던 상단 1px 세로 스크롤 트랩을 border-b + overflow-y-hidden으로 해결했습니다.',
        images: SAMPLE_LIGHTBOX_IMAGES,
    },
    {
        id: 'log-2',
        authorName: 'Hyunseok Byun',
        createdAtLabel: '2026. 12. 03 19:30:04',
        body: 'bblog의 Editor, Markdown, Paginator, UserCard, LinkGroup, LogInfoList, CommentThread, LogFeed, ImageLightbox 15종을 Sharpening 81종 체계에 통합 완료했습니다.',
    },
] as const
