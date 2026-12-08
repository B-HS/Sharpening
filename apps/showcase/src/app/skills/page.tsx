import type { Metadata } from 'next'
import { BUNDLED_SKILLS } from '@entities/skills-bundle/skills-bundle.constant'
import { SkillsGuide } from '@widgets/skills-guide/skills-guide'

export const metadata: Metadata = {
    title: 'Skills 설치',
    description: `Sharpening 을 쓰는 프로젝트에 Claude Code · OpenCode · Gemini CLI 용 skills ${BUNDLED_SKILLS.length}개를 설치하는 방법: 설치 명령, 메뉴 없이 설치하는 옵션, 설치 위치, 갱신 · 제거, 무결성 확인`,
}

const SkillsPage = () => <SkillsGuide />

export default SkillsPage
