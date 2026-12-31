import 'server-only'

import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

export interface UploadedFile {
  id: string
  originalName: string
  mimeType: string
  size: number
  storagePath: string
  uploadedAt: string
}

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads')
const META_FILE = path.join(process.cwd(), 'storage', 'uploads.json')

async function ensureDir() {
  await mkdir(UPLOAD_DIR, { recursive: true })
}

async function readMeta(): Promise<UploadedFile[]> {
  try {
    await ensureDir()
    const raw = await readFile(META_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function writeMeta(files: UploadedFile[]) {
  await ensureDir()
  await writeFile(META_FILE, JSON.stringify(files, null, 2), 'utf8')
}

export async function saveUpload(file: { name: string; type: string; buffer: Buffer }): Promise<UploadedFile> {
  await ensureDir()
  const id = randomUUID()
  const ext = path.extname(file.name) || ''
  const safeName = `${id}${ext}`
  const storagePath = path.join(UPLOAD_DIR, safeName)
  await writeFile(storagePath, file.buffer)

  const record: UploadedFile = {
    id,
    originalName: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.buffer.length,
    storagePath,
    uploadedAt: new Date().toISOString(),
  }

  const meta = await readMeta()
  meta.push(record)
  await writeMeta(meta)
  return record
}

export async function getUploadMeta(id: string): Promise<UploadedFile | undefined> {
  const meta = await readMeta()
  return meta.find((f) => f.id === id)
}

export async function getUploadBuffer(id: string): Promise<{ meta: UploadedFile; buffer: Buffer } | null> {
  const meta = await getUploadMeta(id)
  if (!meta) return null
  try {
    const buffer = await readFile(meta.storagePath)
    return { meta, buffer }
  } catch {
    return null
  }
}
