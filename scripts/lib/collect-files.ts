import { readdir } from 'node:fs/promises'
import path from 'node:path'

/**
 * Recursively lists every file path under a directory.
 */
export const collectFiles = async (directory: string): Promise<readonly string[]> => {
    const entries = await readdir(directory, { withFileTypes: true })
    const nested = await Promise.all(
        entries.map(async (entry) => {
            const fullPath = path.join(directory, entry.name)
            return entry.isDirectory() ? collectFiles(fullPath) : [fullPath]
        }),
    )

    return nested.flat()
}
