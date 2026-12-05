import path from 'node:path'

/**
 * Converts a platform specific path to forward slash separators.
 */
export const toPosixPath = (filePath: string) => filePath.split(path.sep).join('/')
