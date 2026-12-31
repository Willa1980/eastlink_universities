/**
 * Environment configuration validation.
 *
 * Kept dependency-free so it can run in both the Node.js and Edge runtimes
 * (e.g. from `instrumentation.ts` at server start and from `/api/health`).
 */

export type EnvSeverity = 'error' | 'warning'

export interface EnvIssue {
  key: string
  severity: EnvSeverity
  message: string
}

type Env = Record<string, string | undefined>

const PROD = process.env.NODE_ENV === 'production'

function get(env: Env, key: string): string {
  return (env[key] ?? '').trim()
}

export function validateEnv(env: Env = process.env): EnvIssue[] {
  const issues: EnvIssue[] = []

  const authSecret = get(env, 'AUTH_SECRET')
  if (!authSecret) {
    issues.push({
      key: 'AUTH_SECRET',
      severity: PROD ? 'error' : 'warning',
      message: 'AUTH_SECRET is not set; session cookies cannot be signed securely.',
    })
  } else if (authSecret.length < 16) {
    issues.push({
      key: 'AUTH_SECRET',
      severity: 'warning',
      message: 'AUTH_SECRET is shorter than 16 characters; use a long random string.',
    })
  }

  if (!get(env, 'AUTH_URL') && get(env, 'AUTH_TRUST_HOST').toLowerCase() !== 'true') {
    issues.push({
      key: 'AUTH_URL',
      severity: 'warning',
      message: 'Neither AUTH_URL nor AUTH_TRUST_HOST is set; OAuth redirect URLs may be wrong.',
    })
  }

  const notify = get(env, 'NOTIFY_PROVIDER').toLowerCase()
  if (notify === 'smtp') {
    for (const key of ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'] as const) {
      if (!get(env, key)) {
        issues.push({ key, severity: 'warning', message: `NOTIFY_PROVIDER=smtp but ${key} is not set.` })
      }
    }
  }
  if (notify === 'webhook' && !get(env, 'SMS_WEBHOOK_URL')) {
    issues.push({
      key: 'SMS_WEBHOOK_URL',
      severity: 'warning',
      message: 'NOTIFY_PROVIDER=webhook but SMS_WEBHOOK_URL is not set.',
    })
  }

  if (get(env, 'PAYMENT_PROVIDER').toLowerCase() === 'daraja') {
    for (const key of [
      'DARAJA_CONSUMER_KEY',
      'DARAJA_CONSUMER_SECRET',
      'DARAJA_PASSKEY',
      'DARAJA_CALLBACK_URL',
    ] as const) {
      if (!get(env, key)) {
        issues.push({ key, severity: 'warning', message: `PAYMENT_PROVIDER=daraja but ${key} is not set.` })
      }
    }
  }

  if (!get(env, 'VAPID_PUBLIC_KEY') || !get(env, 'VAPID_PRIVATE_KEY')) {
    issues.push({
      key: 'VAPID',
      severity: 'warning',
      message: 'Web push is disabled (VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY are not set).',
    })
  }

  return issues
}

export function logEnvIssues(issues: EnvIssue[] = validateEnv()): void {
  for (const issue of issues) {
    const line = `[env] ${issue.severity.toUpperCase()}: ${issue.key} — ${issue.message}`
    if (issue.severity === 'error') console.error(line)
    else console.warn(line)
  }
}

export function assertEnv(issues: EnvIssue[] = validateEnv()): void {
  const errors = issues.filter((issue) => issue.severity === 'error')
  if (errors.length === 0) return
  throw new Error(
    'Invalid environment configuration:\n' +
      errors.map((issue) => `  - ${issue.key}: ${issue.message}`).join('\n'),
  )
}
