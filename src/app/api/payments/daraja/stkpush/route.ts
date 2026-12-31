import { NextRequest, NextResponse } from 'next/server'
import {
  isDarajaEnabled,
  initiateStkPush,
  mockStkPush,
  type StkPushRequest,
} from '@/lib/daraja'
import { createPaymentIntent } from '@/lib/payments'
import { addPayment } from '@/lib/paymentStore'
import { logger } from '@/lib/logger'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'

/**
 * POST /api/payments/daraja/stkpush
 *
 * Initiates an M-Pesa STK push (Lipa Na M-Pesa Online).
 * When Daraja credentials are configured it calls the real Safaricom API;
 * otherwise falls back to a mock that returns a synthetic checkout ID.
 *
 * Body: { phone, amount, purpose, universityId?, universityName?, applicationId?, email?, name? }
 */
export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.payment)
  if (blocked) return blocked
  try {
    const body = await req.json()
    const phone = String(body.phone || '').trim()
    const amount = Number(body.amount)
    const purpose = String(body.purpose || '').trim()
    const email = String(body.email || '').trim()
    const name = String(body.name || '').trim()
    const universityId = String(body.universityId || '').trim()
    const universityName = String(body.universityName || '').trim()
    const applicationId = String(body.applicationId || '').trim()

    if (!phone || !(amount > 0) || !purpose) {
      return NextResponse.json(
        { error: 'phone, amount (>0), and purpose are required.' },
        { status: 400 },
      )
    }

    const intent = createPaymentIntent({
      purpose,
      amountUSD: amount,
      method: 'mpesa',
      universityId: universityId || undefined,
      universityName: universityName || undefined,
      applicationId: applicationId || undefined,
    })

    const stkRequest: StkPushRequest = {
      phone,
      amount,
      accountRef: intent.reference.slice(0, 12),
      description: purpose.slice(0, 13),
    }

    let stkResponse
    if (isDarajaEnabled()) {
      stkResponse = await initiateStkPush(stkRequest)
    } else {
      // Mock fallback — sandbox not configured
      stkResponse = mockStkPush(stkRequest)
    }

    if (!stkResponse) {
      return NextResponse.json(
        { error: 'STK push failed. Please try again.' },
        { status: 502 },
      )
    }

    // Persist as pending — the callback will confirm or fail it.
    await addPayment({
      ...intent,
      payerEmail: email || undefined,
      payerName: name || undefined,
      checkoutRequestId: stkResponse.checkoutRequestId,
    })

    logger.info('stkpush_initiated', {
      reference: intent.reference,
      checkoutRequestId: stkResponse.checkoutRequestId,
      phone,
      amount,
      purpose,
    })

    return NextResponse.json({
      ok: true,
      checkoutRequestId: stkResponse.checkoutRequestId,
      responseCode: stkResponse.responseCode,
      customerMessage: stkResponse.customerMessage,
      reference: intent.reference,
    })
  } catch (error) {
    logger.error('stkpush_route_error', { error: String(error) })
    return NextResponse.json(
      { error: 'Could not initiate payment. Please try again.' },
      { status: 500 },
    )
  }
}
