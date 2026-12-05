import type { Metadata } from 'next'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import { ComponentDocOverview } from '@widgets/component-doc/component-doc-overview'

export const metadata: Metadata = {
    title: '컴포넌트',
    description: `Sharpening 컴포넌트 ${COMPONENT_DOCS.length}종의 실제 동작 미리보기, 사용법 코드, props, 변형 옵션, 버전 히스토리`,
}

const ComponentsPage = () => <ComponentDocOverview />

export default ComponentsPage
