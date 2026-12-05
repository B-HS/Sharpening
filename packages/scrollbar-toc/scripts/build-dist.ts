import { rm } from 'node:fs/promises'
import path from 'node:path'
import { fixDistImports } from '../../../scripts/lib/module-specifiers'

const PACKAGE_DIR = path.resolve(import.meta.dir, '..')
const DIST_DIR = path.join(PACKAGE_DIR, 'dist')

/**
 * Compiles `src` with `tsconfig.build.json` into `outDir` and appends `.js` to every relative import of the output. Returns the processed file paths.
 */
export const compileScrollbarTocDist = async (outDir: string) => {
    const tsc = Bun.spawn([process.execPath, 'x', '--no-install', 'tsc', '-p', 'tsconfig.build.json', '--outDir', outDir], {
        cwd: PACKAGE_DIR,
        stdout: 'pipe',
        stderr: 'pipe',
    })
    const [exitCode, stdout, stderr] = await Promise.all([tsc.exited, new Response(tsc.stdout).text(), new Response(tsc.stderr).text()])

    if (exitCode !== 0) {
        throw new Error(`tsc 빌드 실패 (exit ${exitCode})\n${stdout}${stderr}`)
    }

    return fixDistImports(outDir)
}

if (import.meta.main) {
    await rm(DIST_DIR, { recursive: true, force: true })
    await compileScrollbarTocDist(DIST_DIR)
}
