import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    reactCompiler: true,
    transpilePackages: ['@sharpning/shadcn', '@sharpning/native'],
}

export default nextConfig
