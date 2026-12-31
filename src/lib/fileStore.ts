import 'server-only'

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { get, put } from '@vercel/blob'

const STORAGE_DIR = join(process.cwd(), 'storage')

function resolve(name: string): string {
  return join(STORAGE_DIR, name)
}

function blobPath(name: string): string {
  return `storage/${name}`
}

interface JsonBackend {
  read<T>(name: string, fallback: T): Promise<T>
  write<T>(name: string, data: T): Promise<void>
}

// In-process overlay. On serverless (Vercel) the filesystem is read-only and
// ephemeral, so if a write fails we keep the value in memory rather than crash.
const memory = new Map<string, unknown>()
const memoryDirty = new Set<string>()

function remember(name: string, data: unknown): void {
  memory.set(name, data)
  memoryDirty.add(name)
}

function memoryValue<T>(name: string): T | undefined {
  return memoryDirty.has(name) ? (memory.get(name) as T) : undefined
}

const fileBackend: JsonBackend = {
  async read<T>(name: string, fallback: T): Promise<T> {
    const cached = memoryValue<T>(name)
    if (cached !== undefined) return cached
    try {
      const raw = await readFile(resolve(name), 'utf8')
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  },
  async write<T>(name: string, data: T): Promise<void> {
    const file = resolve(name)
    try {
      await mkdir(dirname(file), { recursive: true })
      const tmp = `${file}.${process.pid}.${Date.now()}-${Math.random().toString(36).slice(2, 8)}.tmp`
      await writeFile(tmp, JSON.stringify(data, null, 2), 'utf8')
      await rename(tmp, file)
      memoryDirty.delete(name)
    } catch (err) {
      remember(name, data)
      console.error(`[storage] file write failed for ${name}, keeping value in memory`, err)
    }
  },
}

const blobBackend: JsonBackend = {
  async read<T>(name: string, fallback: T): Promise<T> {
    const cached = memoryValue<T>(name)
    if (cached !== undefined) return cached
    try {
      const result = await get(blobPath(name), { access: 'public', useCache: false })
      if (!result || result.statusCode !== 200) {
        return (memory.get(name) as T | undefined) ?? fallback
      }
      const text = await new Response(result.stream).text()
      return JSON.parse(text) as T
    } catch {
      return (memory.get(name) as T | undefined) ?? fallback
    }
  },
  async write<T>(name: string, data: T): Promise<void> {
    try {
      await put(blobPath(name), JSON.stringify(data, null, 2), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      })
      memoryDirty.delete(name)
    } catch (err) {
      remember(name, data)
      console.error(`[storage] blob write failed for ${name}, keeping value in memory`, err)
    }
  },
}

function currentBackend(): JsonBackend {
  return process.env.BLOB_READ_WRITE_TOKEN ? blobBackend : fileBackend
}

// Serializes read-modify-write operations per store within a single process.
const locks = new Map<string, Promise<void>>()

function withLock<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(name) ?? Promise.resolve()
  const run = prev.catch(() => {}).then(fn)
  locks.set(name, run.then(() => undefined, () => undefined))
  return run
}

export function createJsonStore<T>(name: string, fallback: T) {
  return {
    async read(): Promise<T> {
      return currentBackend().read<T>(name, fallback)
    },
    async write(data: T): Promise<void> {
      await withLock(name, () => currentBackend().write<T>(name, data))
    },
    async mutate(fn: (current: T) => T | Promise<T>): Promise<T> {
      return withLock(name, async () => {
        const current = await currentBackend().read<T>(name, fallback)
        const next = await fn(current)
        await currentBackend().write<T>(name, next)
        return next
      })
    },
  }
}

export interface ListRepository<T extends { id: string }> {
  list(): Promise<T[]>
  get(id: string): Promise<T | undefined>
  add(record: T): Promise<T>
  update(id: string, patch: Partial<T>): Promise<boolean>
  remove(id: string): Promise<boolean>
}

export function createListRepository<T extends { id: string }>(name: string): ListRepository<T> {
  const store = createJsonStore<T[]>(name, [])

  const jsonRepo: ListRepository<T> = {
    async list(): Promise<T[]> {
      return store.read()
    },
    async get(id: string): Promise<T | undefined> {
      const rows = await store.read()
      return rows.find((r) => r.id === id)
    },
    async add(record: T): Promise<T> {
      await store.mutate((rows) => {
        rows.push(record)
        return rows
      })
      return record
    },
    async update(id: string, patch: Partial<T>): Promise<boolean> {
      let updated = false
      await store.mutate((rows) => {
        const idx = rows.findIndex((r) => r.id === id)
        if (idx >= 0) {
          rows[idx] = { ...rows[idx], ...patch, id }
          updated = true
        }
        return rows
      })
      return updated
    },
    async remove(id: string): Promise<boolean> {
      let removed = false
      await store.mutate((rows) => {
        const next = rows.filter((r) => r.id !== id)
        removed = next.length !== rows.length
        return next
      })
      return removed
    },
  }

  // Opt-in SQLite backend. The JSON store remains the default; set
  // STORAGE_BACKEND=sqlite to persist through better-sqlite3 instead.
  if (process.env.STORAGE_BACKEND !== 'sqlite') return jsonRepo

  let sqliteRepo: ListRepository<T> | null = null
  const resolveSqlite = async (): Promise<ListRepository<T>> => {
    if (sqliteRepo) return sqliteRepo
    try {
      const mod = await import('./sqliteStore')
      if (!mod.hasSqliteStore(name)) return jsonRepo
      sqliteRepo = mod.createSqliteRepository<T>(name)
      return sqliteRepo
    } catch {
      return jsonRepo
    }
  }

  return {
    async list(): Promise<T[]> {
      return (await resolveSqlite()).list()
    },
    async get(id: string): Promise<T | undefined> {
      return (await resolveSqlite()).get(id)
    },
    async add(record: T): Promise<T> {
      return (await resolveSqlite()).add(record)
    },
    async update(id: string, patch: Partial<T>): Promise<boolean> {
      return (await resolveSqlite()).update(id, patch)
    },
    async remove(id: string): Promise<boolean> {
      return (await resolveSqlite()).remove(id)
    },
  }
}
