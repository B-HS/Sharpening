const USE_CLIENT_PATTERN = /^\s*['"]use client['"]/

/**
 * Returns true when the module source starts with a `'use client'` directive.
 */
export const hasUseClientDirective = (source: string) => USE_CLIENT_PATTERN.test(source)
