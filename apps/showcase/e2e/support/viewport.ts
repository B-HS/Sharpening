import { test, type ViewportSize } from '@playwright/test'

type ViewportUseOptions = Omit<Parameters<typeof test.use>[0], 'viewport'>

/**
 * Applies a viewport size, plus any other fixture options, to every test in the enclosing describe block.
 * @param viewport - viewport entry whose width and height become the browser viewport
 * @param options - additional fixture options such as `hasTouch`, `reducedMotion` or `storageState`
 */
export const applyViewport = (viewport: ViewportSize, options: ViewportUseOptions = {}) =>
    test.use({ ...options, viewport: { width: viewport.width, height: viewport.height } })
