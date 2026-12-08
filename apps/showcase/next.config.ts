import type { NextConfig } from 'next'
import { SHOWCASE_LIST } from './src/entities/showcase/showcase.constant'
import { SITE_BASE_PATH } from './src/shared/constants/site-base-path'

const PAGES_BASE_PATH_PATTERN = /^(\/[A-Za-z0-9._-]+)+$/

const SHARED_CONFIG: NextConfig = {
    reactCompiler: true,
    transpilePackages: ['@sharpening/shadcn'],
}

const createPagesExportConfig = (basePath: string): NextConfig => {
    if (!PAGES_BASE_PATH_PATTERN.test(basePath)) {
        throw new Error(`NEXT_PUBLIC_SHOWCASE_PAGES_BASE_PATH 는 / 로 시작하고 / 로 끝나지 않는 경로여야 합니다: ${basePath}`)
    }

    return { ...SHARED_CONFIG, output: 'export', basePath }
}

const nextConfig: NextConfig =
    SITE_BASE_PATH === ''
        ? {
              ...SHARED_CONFIG,
              redirects: async () => SHOWCASE_LIST.map((showcase) => ({ source: `/${showcase.id}`, destination: showcase.route, permanent: true })),
          }
        : createPagesExportConfig(SITE_BASE_PATH)

export default nextConfig
