import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test'
import type { FC } from 'react'
import { ENGLISH_LABELS } from './support/english-labels'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

const CODE = 'const total = 1'
const MARKDOWN = ['# Title', '', '- [x] first', '- [ ] second', '', '```ts', CODE, '```'].join('\n')
const IMAGE_URL = '/uploaded.png'
const COPY_SELECTOR = '[data-slot="code-block"] button'
const LINK_SUBMIT_SELECTOR = '[data-slot="editor"] form button[type="submit"]'
const UPLOAD_SELECTOR = '#attach-image'

const recordToasts = async () => {
    const { toast } = await import('sonner')
    const success = spyOn(toast, 'success').mockReturnValue('success')
    const error = spyOn(toast, 'error').mockReturnValue('error')

    return () => ({
        success: success.mock.calls.map(([message]) => String(message)),
        error: error.mock.calls.map(([message]) => String(message)),
    })
}

const AttachImageButton: FC = () => {
    const handleClick = () => {
        const input = document.querySelector<HTMLInputElement>('input[type="file"]')

        if (!input) {
            throw new Error('파일 입력 없음')
        }

        const file = new File(['image'], 'photo.png', { type: 'image/png' })
        Object.defineProperty(input, 'files', { value: { item: () => file } })
        input.dispatchEvent(new Event('change', { bubbles: true }))
    }

    return <button id='attach-image' type='button' onClick={handleClick} />
}

useDomEnvironment()

afterEach(() => {
    mock.restore()
})

describe('CodeBlock 문구', () => {
    test('넘기지 않으면 복사 버튼과 토스트가 기본 문구를 쓴다', async () => {
        const { CodeBlock } = await import('../components/code-block')
        const readToasts = await recordToasts()
        const idle = await readRenderedLabels(<CodeBlock code={CODE} />)
        const copied = await readRenderedLabels(<CodeBlock code={CODE} />, [COPY_SELECTOR])

        expect(findHangulLabels(idle.labels)).toEqual(['코드 복사', '복사'])
        expect(findHangulLabels(copied.labels)).toEqual(['코드 복사 완료', '복사됨'])
        expect(readToasts()).toEqual({ success: ['코드를 클립보드에 복사했습니다.'], error: [] })
    })

    test('복사에 실패하면 기본 실패 문구를 알린다', async () => {
        const { CodeBlock } = await import('../components/code-block')
        const readToasts = await recordToasts()
        spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
        const { labels } = await readRenderedLabels(<CodeBlock code={CODE} />, [COPY_SELECTOR])

        expect(findHangulLabels(labels)).toEqual(['코드 복사', '복사'])
        expect(readToasts()).toEqual({ success: [], error: ['클립보드 복사에 실패했습니다.'] })
    })

    test('provider 의 문구로 모두 바뀐다', async () => {
        const { CodeBlock } = await import('../components/code-block')
        const readToasts = await recordToasts()
        const scene = withEnglishLabels(<CodeBlock code={CODE} />)
        const idle = await readRenderedLabels(scene)
        const copied = await readRenderedLabels(scene, [COPY_SELECTOR])
        spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
        await readRenderedLabels(scene, [COPY_SELECTOR])

        expect(idle.labels).toEqual(expect.arrayContaining(['Copy code', 'Copy']))
        expect(copied.labels).toEqual(expect.arrayContaining(['Code copied', 'Copied']))
        expect(findHangulLabels([...idle.labels, ...copied.labels])).toEqual([])
        expect(idle.hasLeakedLabels).toBe(false)
        expect(readToasts()).toEqual({ success: ['Copied the code to the clipboard.'], error: ['Could not copy to the clipboard.'] })
    })

    test('labels 는 provider 보다 강하고 넘긴 것만 바꾼다', async () => {
        const { CodeBlock } = await import('../components/code-block')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            withEnglishLabels(<CodeBlock code={CODE} labels={{ copyCode: 'Copy this example' }} />),
        )

        expect(labels).toEqual(expect.arrayContaining(['Copy this example', 'Copy']))
        expect(labels).not.toContain('Copy code')
        expect(hasLeakedLabels).toBe(false)
    })
})

describe('Markdown 문구', () => {
    test('넘기지 않으면 제목 링크와 체크 항목이 기본 문구를 쓴다', async () => {
        const { Markdown } = await import('../components/markdown')
        const { labels } = await readRenderedLabels(<Markdown content={MARKDOWN} />)

        expect(findHangulLabels(labels)).toEqual(['Title 섹션 링크', '코드 복사', '완료: ', '미완료: ', '복사'])
    })

    test('labels 로 바꾸고 안의 복사 버튼은 provider 를 읽는다', async () => {
        const { Markdown } = await import('../components/markdown')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            withEnglishLabels(<Markdown content={MARKDOWN} labels={ENGLISH_LABELS.markdown} />),
        )

        expect(labels).toEqual(expect.arrayContaining(['Link to Title', 'Done: ', 'Not done: ', 'Copy code']))
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('서버 컴포넌트라 provider 의 문구를 읽지 않는다', async () => {
        const { Markdown } = await import('../components/markdown')
        const { labels } = await readRenderedLabels(withEnglishLabels(<Markdown content={MARKDOWN} />))

        expect(findHangulLabels(labels)).toEqual(['Title 섹션 링크', '완료: ', '미완료: '])
    })
})

describe('Editor 문구', () => {
    test('넘기지 않으면 도구 막대 · 링크 폼 · 빈 화면이 기본 문구를 쓴다', async () => {
        const { Editor } = await import('../components/editor')
        const { TooltipProvider } = await import('../components/tooltip')
        const { labels } = await readRenderedLabels(
            <TooltipProvider>
                <Editor />
            </TooltipProvider>,
            ['[aria-label="링크 삽입"]'],
        )

        expect(findHangulLabels(labels)).toEqual([
            '에디터 이미지 업로드',
            '실행 취소',
            '다시 실행',
            '굵게 (600)',
            '기울임',
            '밑줄',
            '취소선',
            '인라인 코드',
            '코드 블록',
            '링크 삽입',
            '이미지 업로드',
            '작성',
            '분할',
            '미리보기',
            '삽입할 링크 URL',
            '마크다운 편집기',
            '작성',
            '분할',
            '미리보기',
            '적용',
            '취소',
            'Markdown 본문을 입력하세요...',
            '미리볼 마크다운 내용이 없습니다.',
        ])
        expect(labels).toEqual(expect.arrayContaining(['1 lines', '0 chars']))
    })

    test('provider 의 문구로 모두 바뀐다', async () => {
        const { Editor } = await import('../components/editor')
        const { TooltipProvider } = await import('../components/tooltip')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            withEnglishLabels(
                <TooltipProvider>
                    <Editor />
                </TooltipProvider>,
            ),
            ['[aria-label="Insert link"]'],
        )

        expect(labels).toEqual(
            expect.arrayContaining([
                'Editor image upload',
                'Undo',
                'Redo',
                'Bold (600)',
                'Italic',
                'Underline',
                'Strikethrough',
                'Inline code',
                'Code block',
                'Insert link',
                'Upload image',
                'Write',
                'Split',
                'Preview',
                'Link URL',
                'Apply',
                'Cancel',
                'Markdown editor',
                'Write in Markdown...',
                'Nothing to preview.',
                'Lines: 1',
                'Characters: 0',
            ]),
        )
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('미리보기의 Markdown 도 provider 의 문구를 쓴다', async () => {
        const { Editor } = await import('../components/editor')
        const { TooltipProvider } = await import('../components/tooltip')
        const scene = (
            <TooltipProvider>
                <Editor defaultValue={MARKDOWN} />
            </TooltipProvider>
        )
        const base = await readRenderedLabels(scene)
        const replaced = await readRenderedLabels(withEnglishLabels(scene))

        expect(base.labels).toEqual(expect.arrayContaining(['Title 섹션 링크', '완료: ', '미완료: ', '코드 복사', '8 lines']))
        expect(replaced.labels).toEqual(expect.arrayContaining(['Link to Title', 'Done: ', 'Not done: ', 'Copy code', 'Lines: 8']))
        expect(findHangulLabels(replaced.labels)).toEqual([])
    })

    test('고른 글자 없이 링크를 넣으면 링크 문구가 본문에 들어간다', async () => {
        const { Editor } = await import('../components/editor')
        const { TooltipProvider } = await import('../components/tooltip')
        const handleBaseChange = mock((nextValue: string) => nextValue)
        const handleReplacedChange = mock((nextValue: string) => nextValue)
        await readRenderedLabels(
            <TooltipProvider>
                <Editor onChange={handleBaseChange} />
            </TooltipProvider>,
            ['[aria-label="링크 삽입"]', LINK_SUBMIT_SELECTOR],
        )
        await readRenderedLabels(
            withEnglishLabels(
                <TooltipProvider>
                    <Editor onChange={handleReplacedChange} />
                </TooltipProvider>,
            ),
            ['[aria-label="Insert link"]', LINK_SUBMIT_SELECTOR],
        )

        expect(handleBaseChange.mock.calls).toEqual([['[링크 텍스트](https://)']])
        expect(handleReplacedChange.mock.calls).toEqual([['[link text](https://)']])
    })

    test('이미지 업로드 결과를 기본 문구와 바꾼 문구로 알린다', async () => {
        const { Editor } = await import('../components/editor')
        const { TooltipProvider } = await import('../components/tooltip')
        const readToasts = await recordToasts()
        const scenes = [async () => IMAGE_URL, async () => Promise.reject(new Error('denied'))].map((handleUpload) => (
            <TooltipProvider>
                <Editor defaultViewMode='write' onUploadImage={handleUpload} />
                <AttachImageButton />
            </TooltipProvider>
        ))

        for (const scene of scenes) {
            await readRenderedLabels(scene, [UPLOAD_SELECTOR])
            await readRenderedLabels(withEnglishLabels(scene), [UPLOAD_SELECTOR])
        }

        expect(readToasts()).toEqual({
            success: ['이미지를 마크다운 본문에 삽입했습니다.', 'Added the image to the text.'],
            error: ['이미지 업로드에 실패했습니다.', 'Could not upload the image.'],
        })
    })

    test('labels 는 provider 보다, placeholder 속성은 labels 보다 강하다', async () => {
        const { Editor } = await import('../components/editor')
        const { TooltipProvider } = await import('../components/tooltip')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            withEnglishLabels(
                <TooltipProvider>
                    <Editor placeholder='From prop' labels={{ placeholder: 'From labels', undo: 'Step back' }} />
                </TooltipProvider>,
            ),
        )

        expect(labels).toEqual(expect.arrayContaining(['From prop', 'Step back', 'Redo']))
        expect(labels).not.toContain('From labels')
        expect(labels).not.toContain('Write in Markdown...')
        expect(hasLeakedLabels).toBe(false)
    })
})
