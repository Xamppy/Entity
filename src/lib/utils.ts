import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Utility for merging Tailwind CSS classes.
 * Combines clsx for conditional classes with tailwind-merge
 * to properly handle conflicting utility classes.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely call a server action with a fallback value.
 * Used during development when the database may not be available.
 * In production this should be replaced with proper error handling.
 */
export async function safeAction<T>(
  action: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await action()
  } catch {
    return fallback
  }
}
