import type { FC } from 'react'
import { Separator } from '@shared/ui/separator'

const SECTIONS = [
    { title: '프로젝트 이름', value: 'sharpening-console' },
    { title: '기본 리전', value: 'ap-northeast-2' },
    { title: '빌드 명령', value: 'bun run build' },
] as const

const NAV_ITEMS = ['개요', '배포', '로그', '설정'] as const

export const SeparatorDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>가로 · 영역 구분 · decorative false</p>
            <div className='flex flex-col border border-border bg-card'>
                {SECTIONS.map((section, index) => (
                    <div key={section.title} className='flex flex-col'>
                        {index > 0 && <Separator decorative={false} />}
                        <div className='flex flex-col gap-0.5 p-3'>
                            <span className='text-2xs text-muted-foreground'>{section.title}</span>
                            <span className='font-mono text-xs'>{section.value}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>세로 · 인라인 항목 구분</p>
            <div className='flex h-5 flex-wrap items-center gap-3 text-xs'>
                {NAV_ITEMS.map((item, index) => (
                    <div key={item} className='flex h-full items-center gap-3'>
                        {index > 0 && <Separator orientation='vertical' />}
                        <span>{item}</span>
                    </div>
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>텍스트와 함께 · 장식용 기본값</p>
            <div className='flex items-center gap-3'>
                <Separator className='data-[orientation=horizontal]:w-auto data-[orientation=horizontal]:flex-1' />
                <span className='text-2xs text-muted-foreground'>또는 SSO로 계속</span>
                <Separator className='data-[orientation=horizontal]:w-auto data-[orientation=horizontal]:flex-1' />
            </div>
        </section>
    </div>
)
