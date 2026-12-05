import { fixDistImports } from './module-specifiers'

/**
 * Compiles the package at `packageDir` with its `tsconfig.build.json` into `outDir` and appends `.js` to every relative import of the output. Returns the processed file paths.
 */
export const compilePackageDist = async (packageDir: string, outDir: string) => {
    const tsc = Bun.spawn([process.execPath, 'x', '--no-install', 'tsc', '-p', 'tsconfig.build.json', '--outDir', outDir], {
        cwd: packageDir,
        stdout: 'pipe',
        stderr: 'pipe',
    })
    const [exitCode, stdout, stderr] = await Promise.all([tsc.exited, new Response(tsc.stdout).text(), new Response(tsc.stderr).text()])

    if (exitCode !== 0) {
        throw new Error(`tsc 빌드 실패 (exit ${exitCode})\n${stdout}${stderr}`)
    }

    return fixDistImports(outDir)
}
