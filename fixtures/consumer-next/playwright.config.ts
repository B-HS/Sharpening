import { defineConfig } from '@playwright/test'

const BASE_URL = process.env.CONSUMER_BASE_URL

if (!BASE_URL) {
    throw new Error('CONSUMER_BASE_URL 환경 변수에 next start 로 띄운 소비자 앱 주소를 지정하세요.')
}

export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.e2e.ts',
    outputDir: './test-results',
    forbidOnly: true,
    retries: 0,
    workers: 1,
    reporter: 'list',
    use: {
        baseURL: BASE_URL,
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
    },
    projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
})
