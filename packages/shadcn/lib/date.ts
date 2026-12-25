/**
 * Notations that `formatDate` writes.
 */
export type DateFormat = 'YYYY-MM-DD' | 'YYYY.MM.DD'

/**
 * A calendar date read from typed text. `date` is null when that day does not exist, such as February 30.
 */
export type ParsedDate = {
    date: Date | null
    hasTwoDigitParts: boolean
}

const YEAR_LENGTH = 4
const MONTH_DAY_LENGTH = 2
const SEPARATOR_BY_FORMAT: Record<DateFormat, string> = { 'YYYY-MM-DD': '-', 'YYYY.MM.DD': '.' }
const DATE_TEXT_PATTERNS = [
    /^(\d{4})(\d{2})(\d{2})$/,
    /^(\d{4})(?:\s*[-./]\s*|\s+)(\d{1,2})(?:\s*[-./]\s*|\s+)(\d{1,2})\.?$/,
    /^(\d{4})\s*[年년]\s*(\d{1,2})\s*[月월]\s*(\d{1,2})\s*[日일]$/,
] as const

const padNumber = (value: number, length: number) => String(value).padStart(length, '0')

/**
 * Writes the local calendar date with a four-digit year and a two-digit month and day.
 */
export const formatDate = (date: Date, format: DateFormat) =>
    [padNumber(date.getFullYear(), YEAR_LENGTH), padNumber(date.getMonth() + 1, MONTH_DAY_LENGTH), padNumber(date.getDate(), MONTH_DAY_LENGTH)].join(
        SEPARATOR_BY_FORMAT[format],
    )

/**
 * Reads a typed or pasted date in year, month, day order as local midnight: `20261225`, `2026-12-25`, `2026. 12. 25.`, `2026/1/2`, `2026년 12월 25일` or `2026年12月25日`. Returns null for any other text.
 */
export const parseDate = (text: string): ParsedDate | null => {
    const normalizedText = text.normalize('NFKC').trim()
    const match = DATE_TEXT_PATTERNS.map((pattern) => pattern.exec(normalizedText)).find((result) => result !== null)

    if (!match) {
        return null
    }

    const [year = '', month = '', day = ''] = match.slice(1)
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    const isExistingDate = date.getFullYear() === Number(year) && date.getMonth() === Number(month) - 1 && date.getDate() === Number(day)

    return {
        date: isExistingDate ? date : null,
        hasTwoDigitParts: month.length === MONTH_DAY_LENGTH && day.length === MONTH_DAY_LENGTH,
    }
}
