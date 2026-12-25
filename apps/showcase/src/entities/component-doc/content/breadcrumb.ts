import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '현재 페이지까지 거쳐 온 단계를 `11px` 링크 경로로 보여 주는 내비게이션입니다.',
    description: [
        '`Breadcrumb`(`nav`) 안에 `BreadcrumbList`(`ol`)를 두고, 단계마다 `BreadcrumbItem`(`li`)을, 단계 사이에 `BreadcrumbSeparator`를 놓는 합성입니다. 앞 단계는 `BreadcrumbLink`, 마지막 단계는 `BreadcrumbPage`로 씁니다.',
        '목록은 `text-2xs`(`11px`) `leading-none` 보조 색이고 단계 사이 간격은 `6px`(`gap-1.5`)입니다. 링크는 호버 시 글자색만 `foreground`로 바뀌고, 현재 페이지는 `500` 굵기 `foreground`로 구분됩니다.',
        '`BreadcrumbSeparator`는 자식이 없으면 `ChevronRight`를 그리고, 자식을 넘기면 그 내용으로 바꿉니다. 안의 SVG는 `12px` `block`으로 맞춰집니다. `BreadcrumbEllipsis`는 중간 단계를 줄일 때 쓰는 `20px` 상자로, `MoreHorizontal` 아이콘과 스크린리더 전용 문구(기본 `생략됨`)를 그립니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다. `BreadcrumbLink asChild`에 `next/link`의 `Link`를 넣으면 링크 모양을 유지한 채 소프트 내비게이션으로 이동합니다.',
    ],
    usageNotes: [
        'Next.js 앱 안의 경로를 소프트 내비게이션으로 이동하려면 `BreadcrumbLink asChild` + `Link`로 연결합니다. `href`만 주면 일반 `<a>` 링크로 동작합니다.',
        '`BreadcrumbList`는 기본이 `flex-wrap`이라 폭이 모자라면 다음 줄로 넘어갑니다. 높이가 고정된 바(`h-sub-bar`) 안에서는 `className`에 `min-w-0 flex-nowrap whitespace-nowrap`을 주어 한 줄을 유지합니다.',
        '바 안에서 폭이 좁을 때는 앞 단계의 `BreadcrumbItem`과 그 `BreadcrumbSeparator`에 `hidden sm:inline-flex`를 주어 숨기고, 마지막 `BreadcrumbItem`에 `min-w-0`, `BreadcrumbPage`에 `truncate leading-normal`을 주어 말줄임합니다(`/components` 보조 헤더).',
        '구분 아이콘을 바꿀 때는 아이콘을 `BreadcrumbSeparator`의 자식으로 넣어 크기와 세로 정렬을 그대로 받습니다.',
    ],
    accessibility: [
        '`Breadcrumb`은 `aria-label="breadcrumb"`인 `nav` 랜드마크입니다.',
        '`BreadcrumbPage`는 `role="link"`, `aria-disabled="true"`, `aria-current="page"`로 현재 페이지이며 이동할 수 없는 단계임을 알립니다.',
        '`BreadcrumbSeparator`는 `role="presentation"` · `aria-hidden="true"`라 스크린리더가 읽지 않습니다.',
        '`BreadcrumbEllipsis`는 아이콘만 숨기고 화면에 보이지 않는 문구(기본 `생략됨`)를 남겨, 스크린리더가 중간 단계가 줄었음을 목록 항목으로 읽습니다.',
        '`BreadcrumbLink`는 기본이 `<a>`라 `Tab`으로 닿고 `Enter`로 이동합니다. 별도의 포커스 스타일 없이 전역 아웃라인으로 표시됩니다.',
    ],
    props: {
        BreadcrumbLink: {
            asChild: '`true`이면 `<a>`를 만들지 않고 하나뿐인 자식 요소(예: `Link`)에 링크 클래스와 props를 합쳐 렌더링합니다.',
        },
        BreadcrumbEllipsis: {
            labels: '스크린리더가 읽는 생략 문구(`ellipsis`, 기본 `생략됨`)를 바꿉니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다.',
        },
    },
}
