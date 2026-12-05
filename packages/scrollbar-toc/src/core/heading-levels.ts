/**
 * Rank of an `h1` to `h6` heading element.
 */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

/**
 * Every heading level in outline order.
 */
export const HEADING_LEVELS = [1, 2, 3, 4, 5, 6] as const satisfies readonly HeadingLevel[]

/**
 * Returns true when the number is a heading level from `1` to `6`.
 */
export const isHeadingLevel = (value: number): value is HeadingLevel => HEADING_LEVELS.some((level) => level === value)

/**
 * Builds the selector that matches every heading level except `exceptLevels`. Returns an empty string when every level is excluded.
 */
export const toHeadingSelector = (exceptLevels: readonly HeadingLevel[] = []) =>
    HEADING_LEVELS.filter((level) => !exceptLevels.includes(level))
        .map((level) => `h${level}`)
        .join(', ')
