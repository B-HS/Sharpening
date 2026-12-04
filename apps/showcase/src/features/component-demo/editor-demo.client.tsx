'use client'

import { useState, type FC } from 'react'
import { RotateCcw, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'
import { Editor } from '@shared/ui/editor'

const INITIAL_DRAFT = `## 배포 승인 정책 변경

운영 배포는 **두 명의 승인**이 있어야 진행됩니다.

- [x] 승인자 그룹 지정
- [ ] 긴급 배포 예외 규칙 공유

자세한 절차는 \`docs/deploy.md\`를 참고합니다.`

const PUBLISHED_NOTE = `### 워크스페이스 이전 안내

12월 9일 오전 2시부터 30분 동안 *읽기 전용* 모드로 전환됩니다.

> [!NOTE]
> 진행 중인 배포는 이전이 끝난 뒤 자동으로 재개됩니다.`

const UPLOAD_DELAY_MS = 600

const COMPACT_MIN_HEIGHT_CLASS_NAME = 'min-h-32'

export const EditorDemo: FC = () => {
    const [draft, setDraft] = useState(INITIAL_DRAFT)

    const handleUploadImage = async (file: File) => {
        await new Promise((resolve) => setTimeout(resolve, UPLOAD_DELAY_MS))
        return URL.createObjectURL(file)
    }

    return (
        <div className='flex max-w-6xl min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>split · value · onChange 제어 · onUploadImage</p>
                <div className='flex flex-col'>
                    <div className='flex h-10 items-stretch border border-b-0 border-border bg-card'>
                        <span className='flex min-w-0 flex-1 items-center gap-2 px-3 text-xs leading-normal'>
                            <span className='truncate font-mono text-foreground'>notes/deploy-policy.md</span>
                            <span className='shrink-0 text-2xs text-muted-foreground tabular-nums'>{draft.length}자</span>
                        </span>
                        <Button
                            type='button'
                            variant='ghost'
                            size='bar-icon'
                            aria-label='초안 되돌리기'
                            onClick={() => setDraft(INITIAL_DRAFT)}
                            className='border-l border-border'>
                            <RotateCcw />
                        </Button>
                        <Button
                            type='button'
                            variant='ghost'
                            size='bar'
                            onClick={() => toast.success('초안을 저장했습니다.', { description: `${draft.length}자` })}
                            className='border-l border-border'>
                            <Save />
                            저장
                        </Button>
                    </div>
                    <Editor
                        value={draft}
                        onChange={setDraft}
                        onUploadImage={handleUploadImage}
                        defaultViewMode='split'
                        minHeightClassName='min-h-56'
                    />
                </div>
            </section>
            <div className='grid gap-5 lg:grid-cols-2'>
                <section className='flex min-w-0 flex-col gap-2'>
                    <p className='text-2xs font-medium text-muted-foreground'>write · 빈 상태 · placeholder</p>
                    <Editor
                        defaultViewMode='write'
                        placeholder='변경 사항을 Markdown으로 요약하세요...'
                        minHeightClassName={COMPACT_MIN_HEIGHT_CLASS_NAME}
                        className='flex-1'
                    />
                </section>
                <section className='flex min-w-0 flex-col gap-2'>
                    <p className='text-2xs font-medium text-muted-foreground'>preview · defaultValue 비제어</p>
                    <Editor
                        defaultValue={PUBLISHED_NOTE}
                        defaultViewMode='preview'
                        minHeightClassName={COMPACT_MIN_HEIGHT_CLASS_NAME}
                        className='flex-1'
                    />
                </section>
            </div>
        </div>
    )
}
