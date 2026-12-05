import { rm } from 'node:fs/promises'
import path from 'node:path'
import { compilePackageDist } from '../../../scripts/lib/compile-package-dist'

const PACKAGE_DIR = path.resolve(import.meta.dir, '..')
const DIST_DIR = path.join(PACKAGE_DIR, 'dist')

/**
 * Compiles `src` with `tsconfig.build.json` into `outDir` and appends `.js` to every relative import of the output. Returns the processed file paths.
 */
export const compileScrollbarTocDist = (outDir: string) => compilePackageDist(PACKAGE_DIR, outDir)

if (import.meta.main) {
    await rm(DIST_DIR, { recursive: true, force: true })
    await compileScrollbarTocDist(DIST_DIR)
}
