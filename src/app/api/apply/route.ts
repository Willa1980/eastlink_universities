import { NextRequest, NextResponse } from 'next/server'
import { addApplication } from '@/lib/leads'
import { logger } from '@/lib/logger'
import { sendNotification } from '@/lib/notify'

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
    const universityId = typeof body.universityId === 'string' ? body.universityId.trim() : ''
    const documents = Array.isArray(body.documents)
      ? (body.documents as unknown[])
          .filter((d): d is string => typeof d === 'string')
          .map((d) => d.trim())
          .filter(Boolean)
          .slice(0, 20)
      : []

    if (!name || !email || !university || !program) {
      return NextResponse.json({ error: 'Please complete all required fields.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const record = {
      id: `APP-${Date.now()}`,
      name,
      email,
      phone,
      country,
      university,
      program,
      intake,
      universityId: universityId || undefined,
      documents: documents.length > 0 ? documents : undefined,
      createdAt: new Date().toISOString(),
    }
    await addApplication(record)
    await sendNotification({
      channel: 'email',
      to: email,
      subject: 'Application received — EastLink',
      body: `Hi ${name}, we received your application to ${university} (${program}, ${intake}).${documents.length > 0 ? ` ${documents.length} document${documents.length === 1 ? '' : 's'} attached.` : ''} Track it from your EastLink dashboard.`,
    })
    logger.info('application_submitted', { id: record.id, university, program, universityId })
    return NextResponse.json({ ok: true, id: record.id })
  } catch (error) {
    logger.error('application_submit_failed', { error: String(error) })
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
