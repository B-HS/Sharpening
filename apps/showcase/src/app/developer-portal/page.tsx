import type { Metadata } from 'next'
import { DeveloperPortal } from '@widgets/developer-portal/developer-portal'

export const metadata: Metadata = {
    title: '05 개발자 포털',
}

const DeveloperPortalPage = () => <DeveloperPortal />

export default DeveloperPortalPage
