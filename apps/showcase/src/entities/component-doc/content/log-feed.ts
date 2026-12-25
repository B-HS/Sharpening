import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '짧은 작업 로그를 작성하고 첨부 이미지와 함께 시간순으로 보여 주는 마이크로 로그 피드입니다.',
    description: [
        '배포 기록, 작업 메모, 운영 일지처럼 짧은 글을 시간순으로 쌓아 보여 줄 때 씁니다. `use client` 컴포넌트이며, 외곽 `section`은 `border border-border bg-card p-0`이고 영역마다 자기 패딩과 선을 가집니다.',
        '`canWrite`이면 맨 위에 2줄 `Textarea`와, 그 아래 따로 놓인 액션 행(모노 `tabular-nums` 글자 수, `signal` 변형 `로그 기록` 버튼)으로 이루어진 작성 영역을 둡니다.',
        '각 항목(`article`)은 `32px` `Avatar`(이미지가 없으면 이름 이니셜), 작성자, 모노 작성 시각(`time`), 첨부 이미지, 본문 순서입니다. `canDelete`와 `onDeleteEntry`가 함께 있으면 항목마다 `로그 삭제` `icon-xs` 버튼이 보이고, 누르면 `AlertDialog`로 한 번 더 확인합니다.',
        '첨부 이미지는 `128x96px`(`h-24 w-32`) `MediaImage` 썸네일 버튼으로 줄바꿈 배치되고, 누르면 그 항목의 이미지들을 누른 위치부터 `ImageLightbox`로 엽니다.',
        '항목이 없으면 `Empty` 빈 상태를 보입니다. 빈 상태는 `flex-1`이라 루트에 높이를 주면(예: 옆 열과 맞춘 `flex-1`) 남는 높이를 채우고 문구가 가운데 놓입니다. `hasMore`나 `isLoadingMore`이면 맨 아래 `40px` 행에 `더 불러오기` 버튼 또는 `Spinner`를 두고, 이 행이 화면에 `10%` 이상 들어오면(`IntersectionObserver`) `onLoadMore`를 호출합니다.',
    ],
    usageNotes: [
        '항목 목록 상태는 사용처가 가집니다. `onCreateEntry`는 앞뒤 공백을 지운 본문을, `onDeleteEntry`는 항목 `id`를 알려 주므로 사용처가 목록을 갱신해 `entries`로 다시 내려 줍니다. 작성 콜백을 부른 직후 입력란이 비워집니다.',
        '무한 스크롤은 `hasMore`가 `true`이고 `isLoadingMore`가 `false`이며 `onLoadMore`가 있을 때만 관찰합니다. 불러오는 동안 `isLoadingMore`를 `true`로 두어야 같은 요청이 겹치지 않고, 더 불러올 항목이 없으면 `hasMore`를 `false`로 둡니다.',
        '본문이 공백뿐이면 `로그 기록` 버튼이 비활성화됩니다.',
        '이미 테두리가 있는 패널 안에 넣을 때는 `className`으로 외곽 테두리를 지웁니다. `/examples/tech-blog`는 `border-0`을 줍니다.',
    ],
    accessibility: [
        '첨부 썸네일은 `button`이고 접근성 이름은 이미지의 `caption`(없으면 `alt`, 둘 다 없으면 기본 `이미지`)에 기본 `크게 보기`를 붙인 문구입니다. 아이콘 전용 삭제 버튼의 이름은 기본 `로그 삭제`입니다.',
        '불러오는 중에는 `Spinner`가 `role="status"`와 접근성 이름(기본 `불러오는 중`)을 가집니다.',
        '라이트박스와 삭제 확인은 연 요소 없이 상태로 열리지만, 닫히면 열기 직전에 포커스가 있던 요소가 아직 화면에 있는 경우 그 요소로 포커스가 돌아옵니다.',
    ],
    props: {
        LogFeed: {
            entries:
                '시간순으로 그릴 로그 항목 목록입니다. 항목마다 작성자, 작성 시각 문구, 본문, 선택 첨부 이미지를 가집니다. 첨부 이미지는 `ImageLightbox`의 `status`와 `previewUrl`을 받지 않습니다.',
            canWrite: '`true`이면 피드 맨 위에 로그 작성 영역을 그립니다.',
            canDelete: '`true`이고 `onDeleteEntry`가 있으면 항목마다 삭제 버튼을 그립니다.',
            hasMore: '`true`이면 맨 아래에 더 불러오기 행을 두고, 그 행이 화면에 들어오면 `onLoadMore`를 호출합니다.',
            isLoadingMore: '`true`이면 더 불러오기 행에 버튼 대신 `Spinner`를 보이고 자동 호출을 멈춥니다.',
            onCreateEntry: '`로그 기록`을 누르면 앞뒤 공백을 지운 본문을 받아 호출됩니다.',
            onDeleteEntry: '삭제 확인 대화상자에서 `삭제`를 누르면 항목 `id`를 받아 호출됩니다. 없으면 삭제 버튼을 그리지 않습니다.',
            onLoadMore: '더 불러오기 행이 화면에 들어오거나 `더 불러오기` 버튼을 누르면 호출됩니다.',
            labels: "작성 폼, 빈 상태, 이미지와 삭제 버튼, 더 불러오기, 삭제 확인의 문구(`submit` · `openImage` · `loadMore` 등)를 바꿉니다. 이름 목록은 `SharpeningLabels['logFeed']`에 있습니다. `characterCount`는 `{count}`, `openImage`는 `{name}` 자리를 쓸 수 있습니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.",
            className: '외곽 `section`에 클래스를 더합니다. 패널 안에 넣을 때 테두리를 조정하는 데 씁니다.',
        },
    },
}
