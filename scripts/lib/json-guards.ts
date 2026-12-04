import { isRecord } from './is-record'

/**
 * Narrows an unknown value to an array whose every element is a string.
 */
export const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((entry) => typeof entry === 'string')

/**
 * Narrows an unknown value to a plain object whose every value is a string.
 */
export const isStringRecord = (value: unknown): value is Record<string, string> =>
    isRecord(value) && Object.values(value).every((entry) => typeof entry === 'string')
