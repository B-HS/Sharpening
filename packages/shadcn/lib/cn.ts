import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges conditional class names with Tailwind CSS conflict resolution.
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
