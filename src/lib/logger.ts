import 'server-only'

import { appendFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

type Level = 'info' | 'warn' | 'error'

const LOG_DIR = join(process.cwd(), 'storage', 'logs')

function serialize(level: Level, msg: string, meta?: Record<string, unknown>): string {
  return JSON.stringify({
    level,
    msg,
    ...(meta ?? {}),
    ts: new Date().toISOString(),
  })
}

async function writeToFile(entry: string): Promise<void> {
  if (process.env.NODE_ENV !== 'production') return
  try {
    await mkdir(LOG_DIR, { recursive: true })
    await appendFile(join(LOG_DIR, 'app.log'), entry + '\n', 'utf8')
  } catch {
    // logging must never crash the request
  }
}

function emit(level: Level, msg: string, meta?: Record<string, unknown>): void {
  const entry = serialize(level, msg, meta)
  if (process.env.NODE_ENV === 'production') {
    if (level === 'error') console.error(entry)
    else if (level === 'warn') console.warn(entry)
    else console.log(entry)
  }
  void writeToFile(entry)
}

export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => emit('info', msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => emit('warn', msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => emit('error', msg, meta),
}
