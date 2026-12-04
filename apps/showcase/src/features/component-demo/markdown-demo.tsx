import type { FC } from 'react'
import { extractMarkdownToc, Markdown } from '@shared/ui/markdown'

const RELEASE_NOTE_MARKDOWN = `## 릴리스 2.8 요약

이번 릴리스는 **배포 승인 단계**와 *미리보기 환경* 안정성에 집중했습니다.
자세한 변경 이력은 [배포 대시보드](https://status.example.com/releases)에서 확인합니다.

### 주요 변경

1. 운영 배포에 2인 승인 단계를 추가했습니다.
2. 미리보기 환경의 빌드 캐시를 리전별로 분리했습니다.
3. ~~레거시 배포 훅~~ 대신 \`deploy.yml\` 워크플로를 사용합니다.

### 배포 체크리스트

- [x] 스테이징 회귀 테스트 통과
- [x] 마이그레이션 되돌리기 스크립트 리뷰
- [ ] 운영 카나리 15분 관찰

### 리전별 배포 시간

| 리전 | 배포 시간 | 상태 |
| :--- | ---: | :---: |
| 서울 | 94초 | 완료 |
| 도쿄 | 108초 | 완료 |
| 프랑크푸르트 | 131초 | 진행 중 |

### 롤백 명령

\`\`\`bash title=rollback.sh
git revert --no-edit HEAD
git push origin main
\`\`\`

> [!WARNING]
> 롤백 전에 <u>환경 변수 스냅샷</u>이 함께 복원되는지 확인합니다.

배포 채널 검색은 <kbd>Ctrl</kbd> + <kbd>K</kbd>로 엽니다.`

const APPROVAL_NOTICE_MARKDOWN = `운영 배포는 이제 두 명의 승인이 필요합니다.
긴급 배포는 온콜 담당자 한 명의 승인으로 진행합니다.
승인 기록은 배포 상세 화면에 남습니다.`

const TOC_INDENT_CLASS = { 1: 'pl-0', 2: 'pl-0', 3: 'pl-3', 4: 'pl-6', 5: 'pl-6', 6: 'pl-6' } as const

export const MarkdownDemo: FC = () => {
    const tocItems = extractMarkdownToc(RELEASE_NOTE_MARKDOWN)

    return (
        <div className='flex max-w-5xl min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>GFM 본문 · 체크리스트 · 표 · 코드 · 콜아웃 · extractMarkdownToc 목차</p>
                <div className='border border-border bg-card'>
                    <div className='flex h-9 items-center border-b border-border px-3'>
                        <span className='truncate font-mono text-2xs text-muted-foreground'>docs/releases/2.8.md</span>
                    </div>
                    <div className='grid lg:grid-cols-[11rem_minmax(0,1fr)]'>
                        <nav aria-label='릴리스 노트 목차' className='flex flex-col gap-2 border-b border-border p-3 lg:border-r lg:border-b-0'>
                            <p className='text-2xs font-medium text-muted-foreground'>목차</p>
                            <ul className='flex flex-col gap-1.5'>
                                {tocItems.map((item) => (
                                    <li key={item.id} className={TOC_INDENT_CLASS[item.level]}>
                                        <a href={`#${item.id}`} className='text-xs text-muted-foreground transition-colors hover:text-foreground'>
                                            {item.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        <Markdown content={RELEASE_NOTE_MARKDOWN} className='min-w-0 p-4' />
                    </div>
                </div>
            </section>
            <div className='grid gap-5 lg:grid-cols-2'>
                <section className='flex min-w-0 flex-col gap-2'>
                    <p className='text-2xs font-medium text-muted-foreground'>hasHardBreaks 기본 · 줄바꿈 유지</p>
                    <div className='border border-border bg-card'>
                        <Markdown content={APPROVAL_NOTICE_MARKDOWN} className='p-4' />
                    </div>
                </section>
                <section className='flex min-w-0 flex-col gap-2'>
                    <p className='text-2xs font-medium text-muted-foreground'>hasHardBreaks=false · 한 문단으로 이어 쓰기</p>
                    <div className='border border-border bg-card'>
                        <Markdown content={APPROVAL_NOTICE_MARKDOWN} hasHardBreaks={false} className='p-4' />
                    </div>
                </section>
            </div>
        </div>
    )
}
