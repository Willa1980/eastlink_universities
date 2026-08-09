import { NextRequest, NextResponse } from 'next/server'
import { addContactMessage } from '@/lib/leads'
import { logger } from '@/lib/logger'
import { sendNotification } from '@/lib/notify'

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

    const record = {
      id: `c-${Date.now()}`,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    }
    await addContactMessage(record)
    await sendNotification({
      channel: 'email',
      to: email,
      subject: 'We received your message — EastLink',
      body: `Hi ${name}, thanks for contacting EastLink. We received your message about "${subject}" and will respond within 2 business days.`,
    })
    logger.info('contact_message_received', { id: record.id, subject })
    return NextResponse.json({ ok: true, id: record.id })
  } catch (error) {
    logger.error('contact_submit_failed', { error: String(error) })
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
