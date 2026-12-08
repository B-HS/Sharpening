import skillsManifestJson from '@shared/repo/distribution/skills/skills.json'
import rootPackageJson from '@shared/repo/package.json'

const SKILLS_SITE_URL = 'https://b-hs.github.io/Sharpening'

const createSiteFile = (name: string) => ({ name, url: `${SKILLS_SITE_URL}/${name}` })

export const SHARPENING_REPOSITORY_URL = 'https://github.com/B-HS/Sharpening'
export const SHARPENING_LICENSE_URL = `${SHARPENING_REPOSITORY_URL}/blob/main/LICENSE`

export const SKILLS_BUNDLE_VERSION = rootPackageJson.version

export const SKILLS_BUNDLE_RELEASE = {
    commit: process.env.NEXT_PUBLIC_SKILLS_BUNDLE_COMMIT ?? '',
    sha256: process.env.NEXT_PUBLIC_SKILLS_BUNDLE_SHA256 ?? '',
} as const

export const SKILLS_BUNDLE_FILE = {
    INSTALL_SCRIPT: createSiteFile('install.sh'),
    ZIP: createSiteFile('sharpening-skills.zip'),
    CHECKSUM: createSiteFile('sharpening-skills.zip.sha256'),
    MANIFEST: createSiteFile('manifest.json'),
} as const

export const SKILLS_INSTALL_COMMAND = `curl -fsSL ${SKILLS_BUNDLE_FILE.INSTALL_SCRIPT.url} | sh`
export const SKILLS_INSTALL_WITH_OPTIONS_COMMAND = `${SKILLS_INSTALL_COMMAND} -s --`

export const BUNDLED_SKILLS = skillsManifestJson.skills.map(({ name, title, summary, references }) => ({
    name,
    title,
    summary,
    referenceCount: references.length,
}))
