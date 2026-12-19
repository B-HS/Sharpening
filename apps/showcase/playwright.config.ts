import { defineConfig } from '@playwright/test'
import { E2E_BASE_URL, E2E_PORT } from './e2e/support/constants'

const IS_CI = Boolean(process.env.CI)
const WEB_SERVER_TIMEOUT_MS = 180_000
const TEST_TIMEOUT_MS = 60_000
const EXPECT_TIMEOUT_MS = 15_000
const SCREENSHOT_TOLERANCE = 0

export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.e2e.ts',
    tsconfig: './e2e/tsconfig.json',
    outputDir: './test-results',
    snapshotPathTemplate: '{testDir}/__screenshots__/{platform}{/projectName}/{arg}{ext}',
    fullyParallel: true,
    forbidOnly: IS_CI,
    retries: 0,
    timeout: TEST_TIMEOUT_MS,
    reporter: [
        ['list'],
        ['html', { open: 'never', outputFolder: './playwright-report' }],
        ['json', { outputFile: './test-results/e2e-report.json' }],
    ],
    expect: {
        timeout: EXPECT_TIMEOUT_MS,
        toHaveScreenshot: {
            animations: 'disabled',
            caret: 'hide',
            scale: 'css',
            threshold: SCREENSHOT_TOLERANCE,
            maxDiffPixels: SCREENSHOT_TOLERANCE,
            stylePath: './e2e/support/screenshot.css',
        },
    },
    use: {
        baseURL: E2E_BASE_URL,
        deviceScaleFactor: 1,
        locale: 'ko-KR',
        timezoneId: 'Asia/Seoul',
        reducedMotion: 'reduce',
        trace: 'retain-on-failure',
    },
    projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
    webServer: {
        command: `bun run build && bun run start --port ${E2E_PORT}`,
        url: E2E_BASE_URL,
        reuseExistingServer: !IS_CI,
        timeout: WEB_SERVER_TIMEOUT_MS,
    },
})
