import type { Metadata } from 'next'
import { PaasConsole } from '@widgets/paas-console/paas-console'

export const metadata: Metadata = {
    title: '01 PaaS 콘솔',
}

const PaasConsolePage = () => <PaasConsole />

export default PaasConsolePage
