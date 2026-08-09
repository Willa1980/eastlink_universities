import 'server-only'

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const STORAGE_DIR = join(process.cwd(), 'storage')

function resolve(name: string): string {
  return join(STORAGE_DIR, name)
}

async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(resolve(name), 'utf8')
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJsonAtomic<T>(name: string, data: T): Promise<void> {
  const file = resolve(name)
  await mkdir(dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  await writeFile(tmp, JSON.stringify(data, null, 2), 'utf8')
  await rename(tmp, file)
}

export function createJsonStore<T>(name: string, fallback: T) {
  return {
    async read(): Promise<T> {
      return readJson<T>(name, fallback)
    },
    async write(data: T): Promise<void> {
      await writeJsonAtomic<T>(name, data)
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

  return {
    async list(): Promise<T[]> {
      return store.read()
    },
    async get(id: string): Promise<T | undefined> {
      const rows = await store.read()
      return rows.find((r) => r.id === id)
    },
    async add(record: T): Promise<T> {
      const rows = await store.read()
      rows.push(record)
      await store.write(rows)
      return record
    },
    async update(id: string, patch: Partial<T>): Promise<boolean> {
      const rows = await store.read()
      const idx = rows.findIndex((r) => r.id === id)
      if (idx < 0) return false
      rows[idx] = { ...rows[idx], ...patch, id }
      await store.write(rows)
      return true
    },
    async remove(id: string): Promise<boolean> {
      const rows = await store.read()
      const next = rows.filter((r) => r.id !== id)
      if (next.length === rows.length) return false
      await store.write(next)
      return true
    },
  }
}
