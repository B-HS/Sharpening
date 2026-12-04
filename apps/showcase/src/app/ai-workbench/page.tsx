import type { Metadata } from 'next'
import { AiWorkbench } from '@widgets/ai-workbench/ai-workbench'

export const metadata: Metadata = {
    title: '02 AI 워크벤치',
}

const AiWorkbenchPage = () => <AiWorkbench />

export default AiWorkbenchPage
