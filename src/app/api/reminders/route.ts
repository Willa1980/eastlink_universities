import { NextRequest, NextResponse } from 'next/server'
import { getScholarshipById } from '@/data/scholarships'
import { sendNotification } from '@/lib/notify'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const scholarshipId = typeof body.scholarshipId === 'string' ? body.scholarshipId : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''

    const scholarship = getScholarshipById(scholarshipId)
    if (!scholarship) {
      return NextResponse.json({ error: 'Scholarship not found.' }, { status: 404 })
    }

    await sendNotification({
      channel: 'email',
      to: email || 'student@eastlink.africa',
      subject: `Deadline reminder: ${scholarship.name}`,
      body: `Don't forget — ${scholarship.name} (${scholarship.provider}) closes on ${scholarship.deadline}. Apply here: ${scholarship.applyLink}`,
    })

    logger.info('reminder_set', { scholarshipId })
    return NextResponse.json({ ok: true })
  } catch (error) {
    logger.error('reminder_failed', { error: String(error) })
    return NextResponse.json({ error: 'Could not set reminder.' }, { status: 500 })
  }
}
