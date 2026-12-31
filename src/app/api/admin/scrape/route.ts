import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import fs from 'node:fs/promises'

const execFileAsync = promisify(execFile)

/**
 * POST /api/admin/scrape — Trigger the university data scraper (admin only)
 *
 * Body: { write?: boolean }
 *   write=true  → saves scraped data to storage/scraped-universities.json
 *   write=false → dry run, returns changes without saving
 */
export async function POST(req: NextRequest) {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const write = body.write === true

    const scriptPath = path.join(process.cwd(), 'scripts/scrape-universities.ts')
    const args = [scriptPath]
    if (write) args.push('--write')

    const { stdout, stderr } = await execFileAsync('npx', ['tsx', ...args], {
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024,
      timeout: 300_000,
    })

    // Try to read the scraped data report if it was written
    let report = null
    try {
      const reportPath = path.join(process.cwd(), 'storage/scrape-report.json')
      const raw = await fs.readFile(reportPath, 'utf8')
      report = JSON.parse(raw)
    } catch {
      // Report not available (dry run or write failed)
    }

    return NextResponse.json({
      ok: true,
      write,
      output: stdout,
      stderr,
      report,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Scraper failed' },
      { status: 500 },
    )
  }
}

/**
 * GET /api/admin/scrape — Get the last scrape report (admin only)
 */
export async function GET() {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const reportPath = path.join(process.cwd(), 'storage/scrape-report.json')
    const raw = await fs.readFile(reportPath, 'utf8')
    return NextResponse.json(JSON.parse(raw))
  } catch {
    return NextResponse.json({ error: 'No scrape report available' }, { status: 404 })
  }
}
