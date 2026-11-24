/**
 * Minimal logging wrapper. Debug/info logs are silenced in production builds so
 * the shipped bundle is free of the dev `console.log` noise, while real errors
 * still surface. Replaces the scattered raw `console.*` calls.
 */

const isDev = process.env.NODE_ENV !== "production"

export const logger = {
  debug: (...args: unknown[]): void => {
    if (isDev) console.debug(...args)
  },
  info: (...args: unknown[]): void => {
    if (isDev) console.info(...args)
  },
  warn: (...args: unknown[]): void => {
    console.warn(...args)
  },
  error: (message: string, error?: unknown): void => {
    console.error(message, error)
  },
}
