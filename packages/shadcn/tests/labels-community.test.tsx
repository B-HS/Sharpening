import { describe, expect, test } from 'bun:test'
import type { ReactNode } from 'react'
import { formatLabel, type SharpeningLabels } from '../lib/labels'
import { ENGLISH_LABELS } from './support/english-labels'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

const COMMENT_THREAD_LABELS: SharpeningLabels['commentThread'] = {
    title: '댓글',
    bodyPlaceholder: '댓글을 입력하세요...',
    secret: '비밀글',
    submit: '댓글 작성',
    submitting: '작성 중...',
    signInMessage: '댓글을 작성하려면 로그인이 필요합니다.',
    signIn: '로그인',
    loadingMessage: '댓글 영역을 불러오는 중입니다...',
    emptyTitle: '작성된 댓글이 없습니다',
    emptyDescription: '첫 번째 의견을 남겨 토론을 시작하세요.',
    editComment: '댓글 수정',
    deleteComment: '댓글 삭제',
    cancelEdit: '취소',
    confirmEdit: '수정',
    secretMessage: '비밀글입니다.',
    deleteTitle: '댓글 삭제',
    deleteDescription: '선택한 댓글을 삭제하면 복구할 수 없습니다. 계속하시겠습니까?',
    cancelDelete: '취소',
    confirmDelete: '삭제',
}

const LOG_FEED_LABELS: SharpeningLabels['logFeed'] = {
    bodyPlaceholder: '작업 로그나 짧은 메모를 기록하세요...',
    characterCount: '{count} chars',
    submit: '로그 기록',
    emptyTitle: '기록된 마이크로 로그가 없습니다',
    emptyDescription: '새 작업 메모를 남기면 시간순 피드가 생성됩니다.',
    deleteEntry: '로그 삭제',
    openImage: '{name} 크게 보기',
    untitledImage: '이미지',
    loadMore: '더 불러오기',
    loading: '불러오는 중',
    deleteTitle: '로그 삭제',
    deleteDescription: '이 작업 로그를 영구적으로 삭제하시겠습니까?',
    cancelDelete: '취소',
    confirmDelete: '삭제',
}

const OWNER_ID = 'user-1'
const COMMENTS = [
    { id: 'comment-1', userId: OWNER_ID, userName: 'Ada Lovelace', body: 'First note', createdAtLabel: '10:00' },
    { id: 'comment-2', userId: 'user-2', userName: 'Alan Turing', body: 'Hidden note', createdAtLabel: '10:05', isSecret: true },
]

const IMAGE_CAPTION = 'Sunset'
const IMAGE_ALT = 'Harbor'
const ENTRIES = [
    {
        id: 'entry-1',
        authorName: 'Ada Lovelace',
        createdAtLabel: '10:00',
        body: 'Deployed',
        images: [
            { id: 'image-1', url: '/1.png', alt: 'Unused', caption: IMAGE_CAPTION },
            { id: 'image-2', url: '/2.png', alt: IMAGE_ALT },
            { id: 'image-3', url: '/3.png' },
        ],
    },
]

type SceneWrapper = (scene: ReactNode) => ReactNode

const renderAsIs: SceneWrapper = (scene) => scene

const mergeRenderedLabels = (results: readonly Awaited<ReturnType<typeof readRenderedLabels>>[]) => ({
    labels: results.flatMap((result) => result.labels),
    hasLeakedLabels: results.some((result) => result.hasLeakedLabels),
})

const readCommentThread = async (text: SharpeningLabels['commentThread'], wrap: SceneWrapper) => {
    const { CommentThread } = await import('../components/comment-thread')
    const thread = wrap(<CommentThread comments={COMMENTS} currentUserId={OWNER_ID} />)

    return mergeRenderedLabels([
        await readRenderedLabels(thread),
        await readRenderedLabels(thread, [`[aria-label="${text.editComment}"]`]),
        await readRenderedLabels(thread, [`[aria-label="${text.deleteComment}"]`]),
        await readRenderedLabels(wrap(<CommentThread comments={COMMENTS} isSubmitting />)),
        await readRenderedLabels(wrap(<CommentThread comments={[]} isAuthenticated={false} />)),
        await readRenderedLabels(wrap(<CommentThread comments={[]} isLazy />)),
    ])
}

const readLogFeed = async (text: SharpeningLabels['logFeed'], wrap: SceneWrapper) => {
    const { LogFeed } = await import('../components/log-feed')
    const feed = wrap(<LogFeed entries={ENTRIES} canWrite canDelete hasMore onDeleteEntry={() => undefined} />)

    return mergeRenderedLabels([
        await readRenderedLabels(feed),
        await readRenderedLabels(feed, [`[aria-label="${text.deleteEntry}"]`]),
        await readRenderedLabels(wrap(<LogFeed entries={[]} isLoadingMore />)),
    ])
}

const listLogFeedLabels = ({ characterCount, openImage, untitledImage, ...fixedLabels }: SharpeningLabels['logFeed']) => [
    ...Object.values(fixedLabels),
    formatLabel(characterCount, { count: 0 }),
    ...[IMAGE_CAPTION, IMAGE_ALT, untitledImage].map((name) => formatLabel(openImage, { name })),
]

useDomEnvironment()

describe('CommentThread 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { labels, hasLeakedLabels } = await readCommentThread(COMMENT_THREAD_LABELS, renderAsIs)

        expect(labels).toEqual(expect.arrayContaining(Object.values(COMMENT_THREAD_LABELS)))
        expect(hasLeakedLabels).toBe(false)
    })

    test('LocaleProvider 의 문구로 모두 바뀐다', async () => {
        const { labels, hasLeakedLabels } = await readCommentThread(ENGLISH_LABELS.commentThread, withEnglishLabels)

        expect(labels).toEqual(expect.arrayContaining(Object.values(ENGLISH_LABELS.commentThread)))
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('labels 로 넘긴 문구만 LocaleProvider 의 문구를 덮는다', async () => {
        const { CommentThread } = await import('../components/comment-thread')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            withEnglishLabels(<CommentThread comments={[]} labels={{ title: 'Reviews', submit: undefined }} />),
        )

        expect(labels).toEqual(expect.arrayContaining(['Reviews', ENGLISH_LABELS.commentThread.submit]))
        expect(labels).not.toContain(ENGLISH_LABELS.commentThread.title)
        expect(hasLeakedLabels).toBe(false)
    })
})

describe('LogFeed 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { labels, hasLeakedLabels } = await readLogFeed(LOG_FEED_LABELS, renderAsIs)

        expect(labels).toEqual(expect.arrayContaining(listLogFeedLabels(LOG_FEED_LABELS)))
        expect(labels).toEqual(expect.arrayContaining(['0 chars', 'Sunset 크게 보기', 'Harbor 크게 보기', '이미지 크게 보기']))
        expect(hasLeakedLabels).toBe(false)
    })

    test('LocaleProvider 의 문구로 모두 바뀐다', async () => {
        const { labels, hasLeakedLabels } = await readLogFeed(ENGLISH_LABELS.logFeed, withEnglishLabels)

        expect(labels).toEqual(expect.arrayContaining(listLogFeedLabels(ENGLISH_LABELS.logFeed)))
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('labels 로 넘긴 문구만 LocaleProvider 의 문구를 덮는다', async () => {
        const { LogFeed } = await import('../components/log-feed')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            withEnglishLabels(<LogFeed entries={[]} canWrite labels={{ emptyTitle: 'Nothing recorded', submit: undefined }} />),
        )

        expect(labels).toEqual(expect.arrayContaining(['Nothing recorded', ENGLISH_LABELS.logFeed.submit]))
        expect(labels).not.toContain(ENGLISH_LABELS.logFeed.emptyTitle)
        expect(hasLeakedLabels).toBe(false)
    })
})
