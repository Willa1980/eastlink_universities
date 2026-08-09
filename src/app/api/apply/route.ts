import { NextRequest, NextResponse } from 'next/server'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const STORAGE_DIR = join(process.cwd(), 'storage')
const FILE = join(STORAGE_DIR, 'applications.json')

interface Application {
  id: string
  name: string
  email: string
  phone: string
  country: string
  university: string
  program: string
  intake: string
  createdAt: string
}

async function appendApplication(record: Application) {
  await mkdir(STORAGE_DIR, { recursive: true })
  let existing: Application[] = []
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
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const country = typeof body.country === 'string' ? body.country.trim() : ''
    const university = typeof body.university === 'string' ? body.university.trim() : ''
    const program = typeof body.program === 'string' ? body.program.trim() : ''
    const intake = typeof body.intake === 'string' ? body.intake.trim() : ''

    if (!name || !email || !university || !program) {
      return NextResponse.json({ error: 'Please complete all required fields.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const record: Application = {
      id: `APP-${Date.now()}`,
      name,
      email,
      phone,
      country,
      university,
      program,
      intake,
      createdAt: new Date().toISOString(),
    }
    await appendApplication(record)
    return NextResponse.json({ ok: true, id: record.id })
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
