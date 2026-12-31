/**
 * Runs once when the server starts (Node.js runtime). Validates environment
 * configuration and fails fast on fatal problems in production.
 */
export async function register(): Promise<void> {
  const { assertEnv, logEnvIssues } = await import('./lib/env')
  logEnvIssues()
  assertEnv()
}
