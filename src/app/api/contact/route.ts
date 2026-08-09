import { NextRequest, NextResponse } from 'next/server'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const STORAGE_DIR = join(process.cwd(), 'storage')
const FILE = join(STORAGE_DIR, 'contact.json')

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
}

async function appendMessage(record: ContactMessage) {
  await mkdir(STORAGE_DIR, { recursive: true })
  let existing: ContactMessage[] = []
  try {
    existing = JSON.parse(await readFile(FILE, 'utf8'))
  } catch {
    existing = []
  }
  existing.push(record)
  await writeFile(FILE, JSON.stringify(existing, null, 2), 'utf8')
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const record: ContactMessage = {
      id: `c-${Date.now()}`,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    }
    await appendMessage(record)
    return NextResponse.json({ ok: true, id: record.id })
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
