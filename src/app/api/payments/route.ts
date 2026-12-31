import { NextRequest, NextResponse } from 'next/server'
import { createPaymentIntent, confirmPayment, FEE_PRESETS } from '@/lib/payments'
import { addPayment, listPayments } from '@/lib/paymentStore'
import { universities } from '@/data/universities'
import { logger } from '@/lib/logger'
import { sendNotification } from '@/lib/notify'
import { isDarajaEnabled } from '@/lib/daraja'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'

export async function GET() {
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const payments = await listPayments()
  const visible = isAdminUser(user)
    ? payments
    : payments.filter(
        (p) =>
          (p as { payerUserId?: string }).payerUserId === user.id ||
          (!(p as { payerUserId?: string }).payerUserId &&
            p.payerEmail?.toLowerCase() === user.email.toLowerCase()),
      )
  return NextResponse.json({ payments: visible.slice(0, 20), darajaEnabled: isDarajaEnabled() })
}

export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.payment)
  if (blocked) return blocked
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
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

    // When Daraja is enabled and method is mpesa, redirect to the STK push route.
    if (method === 'mpesa' && isDarajaEnabled()) {
      return NextResponse.json({
        redirect: '/api/payments/daraja/stkpush',
        message: 'Use the /api/payments/daraja/stkpush endpoint for M-Pesa payments.',
      }, { status: 303 })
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
      payerEmail: email || user.email || undefined,
      payerName: name || user.name || undefined,
      payerUserId: user.id,
    })

    await sendNotification({
      channel: 'email',
      to: email || 'student@eastafricanuniversities.education',
      subject: `Receipt ${paid.reference} — East African Universities`,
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
