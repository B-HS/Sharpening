import { mkdir, readdir, readFile, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { isRecord } from './lib/is-record'
import { readManifestIdentity } from './release'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const PACKAGE_DIRS = ['css', 'scrollbar-toc', 'shadcn', 'native'] as const
const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const
const TARBALL_EXTENSION = '.tgz'
const BYTES_PER_KIB = 1024

/**
 * Package to pack: its directory, manifest name and the names of every package it depends on in any dependency field.
 */
export type PackManifest = {
    directory: string
    name: string
    dependencyNames: readonly string[]
}

/**
 * Default output directory of the packed tarballs (`dist/packages` under the repository root).
 */
export const PACK_OUTPUT_DIR = path.join(ROOT_DIR, 'dist', 'packages')

export type PackedTarball = Awaited<ReturnType<typeof packPackage>>

/**
 * Returns the file name `bun pm pack` gives a package: the scope's `@` dropped and `/` replaced with `-`, followed by the version.
 */
export const toTarballFileName = (name: string, version: string) => `${name.replace(/^@/, '').replace('/', '-')}-${version}${TARBALL_EXTENSION}`

/**
 * Picks the tarball file names out of a directory listing so a new pack run starts from an empty set.
 */
export const selectTarballFileNames = (fileNames: readonly string[]) => fileNames.filter((fileName) => fileName.endsWith(TARBALL_EXTENSION))

/**
 * Formats a byte count as `<KiB> KiB (<bytes> bytes)`.
 */
export const formatByteSize = (byteSize: number) => `${(byteSize / BYTES_PER_KIB).toFixed(1)} KiB (${byteSize} bytes)`

/**
 * Formats one summary line per tarball: name, path relative to the repository root, size and number of packed files.
 */
export const formatPackSummary = (tarballs: readonly Pick<PackedTarball, 'name' | 'filePath' | 'byteSize' | 'fileCount'>[]) =>
    tarballs.map(
        ({ name, filePath, byteSize, fileCount }) =>
            `${name}: ${path.relative(ROOT_DIR, filePath)} | ${formatByteSize(byteSize)} | 파일 ${fileCount}개`,
    )

/**
 * Counts the file entries of a gzipped tarball.
 */
export const countTarballFiles = async (bytes: Uint8Array) => (await new Bun.Archive(bytes).files()).size

/**
 * Orders packages into stages so a package is packed only after the packed packages it depends on. Packages of one stage do not depend on each other
 * and can be packed in parallel. Dependencies outside the given packages are ignored. Throws when the packages depend on each other in a cycle.
 */
export const toPackStages = <Manifest extends Pick<PackManifest, 'name' | 'dependencyNames'>>(manifests: readonly Manifest[]) => {
    const packedNames = new Set(manifests.map((manifest) => manifest.name))

    const buildStages = (remaining: readonly Manifest[], packed: ReadonlySet<string>): Manifest[][] => {
        if (remaining.length === 0) {
            return []
        }

        const ready = remaining.filter((manifest) =>
            manifest.dependencyNames.every((name) => name === manifest.name || !packedNames.has(name) || packed.has(name)),
        )

        if (ready.length === 0) {
            throw new Error(`패키지 의존이 순환합니다: ${remaining.map((manifest) => manifest.name).join(', ')}`)
        }

        return [
            ready,
            ...buildStages(
                remaining.filter((manifest) => !ready.includes(manifest)),
                new Set([...packed, ...ready.map((manifest) => manifest.name)]),
            ),
        ]
    }

    return buildStages(manifests, new Set())
}

/**
 * Reads the manifests of the packed packages (`packages/css`, `scrollbar-toc`, `shadcn`, `native`).
 */
export const readPackManifests = async () =>
    Promise.all(
        PACKAGE_DIRS.map(async (packageDir) => {
            const directory = path.join(ROOT_DIR, 'packages', packageDir)
            const source = await readFile(path.join(directory, 'package.json'), 'utf8')
            const parsed: unknown = JSON.parse(source)
            const dependencyNames = DEPENDENCY_FIELDS.flatMap((field) => {
                const dependencies = isRecord(parsed) ? parsed[field] : undefined
                return isRecord(dependencies) ? Object.keys(dependencies) : []
            })

            return { directory, name: readManifestIdentity(source).name, dependencyNames }
        }),
    )

const removeStaleTarballs = async (outputDir: string) => {
    const fileNames = selectTarballFileNames(await readdir(outputDir))
    await Promise.all(fileNames.map((fileName) => rm(path.join(outputDir, fileName), { force: true })))

    return fileNames
}

const packPackage = async (packageDir: string, outputDir: string) => {
    const { name, version } = readManifestIdentity(await readFile(path.join(packageDir, 'package.json'), 'utf8'))
    const pack = Bun.spawn([process.execPath, 'pm', 'pack', '--destination', outputDir], { cwd: packageDir, stdout: 'pipe', stderr: 'pipe' })
    const [exitCode, stdout, stderr] = await Promise.all([pack.exited, new Response(pack.stdout).text(), new Response(pack.stderr).text()])

    if (exitCode !== 0) {
        throw new Error(`${name} pack 실패 (exit ${exitCode})\n${stdout}${stderr}`)
    }

    const filePath = path.join(outputDir, toTarballFileName(name, version))
    const [fileStat, bytes] = await Promise.all([stat(filePath), Bun.file(filePath).bytes()])

    return { name, version, filePath, byteSize: fileStat.size, fileCount: await countTarballFiles(bytes) }
}

/**
 * Builds and packs `@sharpening/css`, `@sharpening/scrollbar-toc`, `@sharpening/shadcn` and `@sharpening/native` into `outputDir` after deleting its previous tarballs.
 * Each package's `prepack` runs its `build` first, so packages are packed in dependency stages ({@link toPackStages}): a package whose build reads
 * another package's `dist` (such as `@sharpening/shadcn` type-checking against `@sharpening/scrollbar-toc`) starts only after that package's build finished.
 * Packages of one stage are packed in parallel; their builds write only inside their own package directory.
 */
export const packPackages = async (outputDir = PACK_OUTPUT_DIR) => {
    await mkdir(outputDir, { recursive: true })
    const removed = await removeStaleTarballs(outputDir)
    if (removed.length > 0) {
        console.log(`이전 tarball ${removed.length}개 삭제: ${removed.join(', ')}`)
    }

    const stages = toPackStages(await readPackManifests())
    const tarballs = await stages.reduce<Promise<PackedTarball[]>>(
        async (packed, stage) => [...(await packed), ...(await Promise.all(stage.map((manifest) => packPackage(manifest.directory, outputDir))))],
        Promise.resolve([]),
    )
    formatPackSummary(tarballs).forEach((line) => console.log(line))

    return tarballs
}

if (import.meta.main) {
    try {
        await packPackages()
    } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exitCode = 1
    }
}
