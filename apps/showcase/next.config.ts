import type { NextConfig } from 'next'
import { SHOWCASE_LIST } from './src/entities/showcase/showcase.constant'

const nextConfig: NextConfig = {
    reactCompiler: true,
    transpilePackages: ['@sharpning/shadcn', '@sharpning/native'],
    redirects: async () => SHOWCASE_LIST.map((showcase) => ({ source: `/${showcase.id}`, destination: showcase.route, permanent: true })),
}

export default nextConfig
