import { NextRequest, NextResponse } from 'next/server'
import { createPaymentIntent, confirmPayment, FEE_PRESETS } from '@/lib/payments'
import { addPayment, listPayments } from '@/lib/paymentStore'
import { universities } from '@/data/universities'
import { logger } from '@/lib/logger'
import { sendNotification } from '@/lib/notify'

export async function GET() {
  const payments = await listPayments()
  return NextResponse.json({ payments: payments.slice(0, 20) })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const purpose = typeof body.purpose === 'string' ? body.purpose.trim() : ''
    const amountUSD = Number(body.amountUSD)
    const method = body.method === 'card' ? 'card' : 'mpesa'
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const applicationId = typeof body.applicationId === 'string' ? body.applicationId.trim() : ''
    const universityId = typeof body.universityId === 'string' ? body.universityId.trim() : ''
    let universityName = typeof body.universityName === 'string' ? body.universityName.trim() : ''

    if (!purpose || !(amountUSD > 0)) {
      return NextResponse.json({ error: 'A purpose and valid amount are required.' }, { status: 400 })
    }

    // Resolve the university name from seed data when only the id is provided,
    // so the settlement record is always tagged with a canonical name.
    if (universityId && !universityName) {
      const uni = universities.find((u) => u.id === universityId)
      universityName = uni?.name ?? ''
    }
    if (universityId && !universityName) {
      return NextResponse.json({ error: 'Unknown university. Remove it or pick one from the list.' }, { status: 400 })
    }

    // Simulated gateway: create intent, "charge", confirm.
    const intent = createPaymentIntent({
      purpose,
      amountUSD,
      method,
      universityId: universityId || undefined,
      universityName: universityName || undefined,
      applicationId: applicationId || undefined,
    })
    const paid = confirmPayment(intent)

    await addPayment({
      ...paid,
      payerEmail: email || undefined,
      payerName: name || undefined,
    })

    await sendNotification({
      channel: 'email',
      to: email || 'student@eastlink.africa',
      subject: `Receipt ${paid.reference} — EastLink`,
      body: [
        `Your payment of $${paid.amountUSD} for "${paid.purpose}" via ${method.toUpperCase()} is confirmed.`,
        `Reference: ${paid.reference}.`,
        universityName ? `University: ${universityName}.` : null,
        applicationId ? `Application: ${applicationId}.` : null,
      ]
        .filter(Boolean)
        .join(' '),
    })

    logger.info('payment_confirmed', {
      id: paid.id,
      reference: paid.reference,
      amountUSD,
      method,
      universityId: paid.universityId ?? null,
      applicationId: paid.applicationId ?? null,
    })
    return NextResponse.json({
      ok: true,
      payment: paid,
      presets: FEE_PRESETS,
    })
  } catch (error) {
    logger.error('payment_failed', { error: String(error) })
    return NextResponse.json({ error: 'Payment could not be processed. Please try again.' }, { status: 500 })
  }
}
