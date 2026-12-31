import 'server-only'

/**
 * Resolves the public base URL of the app for building absolute links
 * (email call-to-actions, reset links, etc). Prefers an explicit public URL,
 * then the NextAuth URL, and finally falls back to localhost for development.
 */
export function appBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    'http://localhost:3000'
  return raw.replace(/\/+$/, '')
}
