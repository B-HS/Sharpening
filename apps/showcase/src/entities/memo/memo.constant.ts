import type { Memo, MemoBlock, MemoBlockKind, MemoComment, MemoFolder, MemoListGroup, MemoRevision } from '@entities/memo/memo.type'

export const MEMO_ALL_FOLDER_ID = 'all'

export const MEMO_MAX_INDENT = 4

export const MEMO_AUTHOR = '한지우'

export const MEMO_FOLDERS: readonly MemoFolder[] = [
    { id: 'work', parentId: null, name: '업무' },
    { id: 'work-web', parentId: 'work', name: '웹' },
    { id: 'work-server', parentId: 'work', name: '서버' },
    { id: 'work-server-cost', parentId: 'work-server', name: '비용' },
    { id: 'home', parentId: null, name: '개인' },
    { id: 'home-trip', parentId: 'home', name: '여행' },
    { id: 'recipe', parentId: null, name: '레시피' },
] as const

export const MEMO_GROUPS: readonly { id: MemoListGroup; label: string }[] = [
    { id: 'today', label: '오늘' },
    { id: 'yesterday', label: '어제' },
    { id: 'week', label: '지난 7일' },
] as const

export const MEMO_BLOCK_KINDS: readonly { kind: MemoBlockKind; label: string; keyword: string; mark: string }[] = [
    { kind: 'text', label: '본문', keyword: 'text', mark: '' },
    { kind: 'heading', label: '제목', keyword: 'heading', mark: '#' },
    { kind: 'check', label: '체크리스트', keyword: 'check', mark: '[]' },
    { kind: 'quote', label: '인용', keyword: 'quote', mark: '>' },
    { kind: 'divider', label: '구분선', keyword: 'divider', mark: '---' },
] as const

const createBlocks = (memoId: string, blocks: readonly (Partial<MemoBlock> & Pick<MemoBlock, 'text'>)[]): readonly MemoBlock[] =>
    blocks.map((block, index) => ({ kind: 'text', indent: 0, ...block, id: `${memoId}-${index + 1}` }))

export const MEMO_LIST: readonly Memo[] = [
    {
        id: 'weekly',
        folderId: 'work',
        title: '주간 회의록',
        editedLabel: '17:20',
        group: 'today',
        isPinned: true,
        blocks: createBlocks('weekly', [
            { text: '메모 앱의 첫 화면을 이번 주에 정한다. 웹은 시안을 확인한 뒤에 만들고 API 는 따로 이어 간다.' },
            { kind: 'heading', text: '이번 주에 끝낼 것' },
            { kind: 'check', text: '폴더와 메모 목록의 API 확인', isChecked: true },
            { kind: 'check', text: '목록과 글쓰기 화면의 시안 고르기' },
            { kind: 'check', text: '오프라인일 때 보일 문구 정하기' },
            { kind: 'check', text: '휴대전화에서 새 메모 버튼의 자리 정하기', indent: 1 },
            { kind: 'heading', text: '정한 것' },
            { kind: 'quote', text: '새 메모 버튼은 컴퓨터와 휴대전화에서 같은 자리에 둔다.' },
        ]),
    },
    {
        id: 'deploy',
        folderId: 'work-server',
        title: '배포 순서',
        editedLabel: '15:02',
        group: 'today',
        isPinned: false,
        blocks: createBlocks('deploy', [
            { text: 'dev 에서 확인하고 prod 로 올린다.' },
            { kind: 'check', text: '마이그레이션이 있는지 보기', isChecked: true },
            { kind: 'check', text: '되돌리는 방법 적어 두기' },
        ]),
    },
    {
        id: 'cost',
        folderId: 'work-server-cost',
        title: '서버 비용',
        editedLabel: '11:48',
        group: 'today',
        isPinned: false,
        blocks: createBlocks('cost', [{ text: '앱 서버, 저장 공간, 도메인을 달마다 더해 본다.' }, { text: '저장 공간은 첨부가 늘면 먼저 커진다.' }]),
    },
    {
        id: 'font',
        folderId: 'work-web',
        title: '폰트 비교',
        editedLabel: '2026.12.28',
        group: 'yesterday',
        isPinned: false,
        blocks: createBlocks('font', [{ text: '본문은 Pretendard, 숫자와 날짜는 JetBrains Mono 로 정했다.' }]),
    },
    {
        id: 'trip',
        folderId: 'home-trip',
        title: '겨울 여행 준비',
        editedLabel: '2026.12.28',
        group: 'yesterday',
        isPinned: false,
        blocks: createBlocks('trip', [
            { kind: 'check', text: '숙소 고르기', isChecked: true },
            { kind: 'check', text: '두꺼운 장갑 사기' },
        ]),
    },
    {
        id: 'review',
        folderId: 'work',
        title: '분기 회고',
        editedLabel: '2026.12.26',
        group: 'week',
        isPinned: false,
        blocks: createBlocks('review', [{ text: '짧은 회의로 끝내고 글로 남긴 것이 잘됐다.' }, { text: '다음 분기에는 점검 날짜를 먼저 정한다.' }]),
    },
    {
        id: 'search',
        folderId: 'work-web',
        title: '검색 개선 생각',
        editedLabel: '2026.12.25',
        group: 'week',
        isPinned: false,
        blocks: createBlocks('search', [{ text: '한글 초성만 쳐도 찾을 수 있게 한다.' }, { kind: 'check', text: '회의 날짜로 거르기' }]),
    },
    {
        id: 'backup',
        folderId: 'work-server',
        title: '백업 점검 기록',
        editedLabel: '2026.12.25',
        group: 'week',
        isPinned: false,
        blocks: createBlocks('backup', [{ text: '백업한 파일로 되살리는 것까지 해 봤다.' }]),
    },
    {
        id: 'soup',
        folderId: 'recipe',
        title: '된장국',
        editedLabel: '2026.12.24',
        group: 'week',
        isPinned: false,
        blocks: createBlocks('soup', [{ text: '두부는 마지막에 넣는다.' }]),
    },
    {
        id: 'desk',
        folderId: 'home',
        title: '책상 배치',
        editedLabel: '2026.12.24',
        group: 'week',
        isPinned: false,
        blocks: createBlocks('desk', [{ text: '모니터를 창과 직각으로 두면 빛이 덜 비친다.' }]),
    },
] as const

export const MEMO_COMMENTS: readonly MemoComment[] = [
    {
        id: 'comment-1',
        memoId: 'weekly',
        blockId: 'weekly-4',
        author: MEMO_AUTHOR,
        timeLabel: '17:24',
        text: '칸이 몇 개까지 늘어나는지도 같이 정하기',
    },
    { id: 'comment-2', memoId: 'weekly', blockId: 'weekly-4', author: '김민지', timeLabel: '17:31', text: '옆 칸은 하나만 열리게 두면 좋겠어요' },
    { id: 'comment-3', memoId: 'weekly', blockId: 'weekly-5', author: MEMO_AUTHOR, timeLabel: '16:41', text: '짧게 한 줄로' },
] as const

export const MEMO_REVISIONS: readonly MemoRevision[] = [
    {
        id: 'weekly-r3',
        memoId: 'weekly',
        timeLabel: '16:41',
        summary: '할 일 2개를 더함',
        blocks: createBlocks('weekly', [
            { text: '메모 앱의 첫 화면을 이번 주에 정한다. 웹은 시안을 확인한 뒤에 만들고 API 는 따로 이어 간다.' },
            { kind: 'heading', text: '이번 주에 끝낼 것' },
            { kind: 'check', text: '폴더와 메모 목록의 API 확인', isChecked: true },
            { kind: 'check', text: '목록과 글쓰기 화면의 시안 고르기' },
            { kind: 'check', text: '오프라인일 때 보일 문구 정하기' },
            { kind: 'check', text: '휴대전화에서 새 메모 버튼의 자리 정하기', indent: 1 },
        ]),
    },
    {
        id: 'weekly-r2',
        memoId: 'weekly',
        timeLabel: '14:05',
        summary: '첫 문장을 고침',
        blocks: createBlocks('weekly', [
            { text: '메모 앱의 첫 화면을 이번 주에 정한다. 웹은 시안을 확인한 뒤에 만들고 API 는 따로 이어 간다.' },
            { kind: 'heading', text: '이번 주에 끝낼 것' },
            { kind: 'check', text: '폴더와 메모 목록의 API 확인', isChecked: true },
            { kind: 'check', text: '새 메모 버튼 정하기' },
        ]),
    },
    {
        id: 'weekly-r1',
        memoId: 'weekly',
        timeLabel: '09:32',
        summary: '메모를 만듦',
        blocks: createBlocks('weekly', [
            { text: '메모 앱의 첫 화면을 정한다.' },
            { kind: 'heading', text: '이번 주에 끝낼 것' },
            { kind: 'check', text: '폴더와 메모 목록의 API 확인' },
        ]),
    },
] as const
