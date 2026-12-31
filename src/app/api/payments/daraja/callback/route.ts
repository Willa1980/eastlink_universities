import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'node:crypto'
import type { DarajaCallback } from '@/lib/daraja'
import { logger } from '@/lib/logger'
import { sendNotification } from '@/lib/notify'
import { createJsonStore } from '@/lib/fileStore'
import type { StoredPayment } from '@/lib/paymentStore'

/**
 * POST /api/payments/daraja/callback
 *
 * Safaricom calls this endpoint after the user completes (or cancels) the STK
 * push. We verify the request origin via HMAC signature when DARAJA_CALLBACK_SECRET
 * is set, then update the payment record and send a receipt notification on success.
 */

const DARAJA_SECRET = process.env.DARAJA_CALLBACK_SECRET || ''

function verifySignature(req: NextRequest, body: string): boolean {
  if (!DARAJA_SECRET) return true // no secret configured = skip check (dev mode)
  const sig = req.headers.get('x-daraja-signature')
  if (!sig) return false
  const expected = createHmac('sha256', DARAJA_SECRET).update(body).digest('hex')
  return sig === expected
}

const payments = createJsonStore<StoredPayment[]>('payments.json', [])

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()

    // Verify HMAC signature if callback secret is configured
    if (!verifySignature(req, rawBody)) {
      logger.warn('daraja_callback_invalid_signature', {})
      return NextResponse.json({ ok: true }) // still 200 to avoid retries
    }

    const body: DarajaCallback = JSON.parse(rawBody)
    const cb = body.stkCallback

    if (!cb) {
      return NextResponse.json({ ok: true })
    }

    const { checkoutRequestId, resultCode, resultDesc, callbackMetadata } = cb

    logger.info('daraja_callback_received', {
      checkoutRequestId,
      resultCode,
      resultDesc,
    })

    // Find the matching payment by checkoutRequestId
    const rows = await payments.read()
    const idx = rows.findIndex((r) => r.checkoutRequestId === checkoutRequestId)
    if (idx === -1) {
      logger.warn('daraja_callback_unknown_checkout', { checkoutRequestId })
      return NextResponse.json({ ok: true })
    }

    const payment = rows[idx]

    if (resultCode === 0) {
      // Success — extract M-Pesa receipt from metadata
      const mpesaReceipt = callbackMetadata?.Item?.find(
        (i) => i.Name === 'MpesaReceiptNumber',
      )?.Value as string | undefined

      rows[idx] = {
        ...payment,
        status: 'paid',
        mpesaReceipt,
        paidAt: new Date().toISOString(),
      }
      await payments.write(rows)

      // Send receipt notification
      await sendNotification({
        channel: 'email',
        to: payment.payerEmail || 'student@eastafricanuniversities.education',
        subject: `M-Pesa Receipt ${payment.reference} — East African Universities`,
        body: [
          `Your M-Pesa payment of KES ${payment.amountUSD} for "${payment.purpose}" is confirmed.`,
          `Reference: ${payment.reference}.`,
          mpesaReceipt ? `M-Pesa Receipt: ${mpesaReceipt}.` : null,
        ]
          .filter(Boolean)
          .join(' '),
      })

      logger.info('daraja_payment_confirmed', {
        id: payment.id,
        reference: payment.reference,
        mpesaReceipt,
      })
    } else {
      // Failed / cancelled
      rows[idx] = { ...payment, status: 'failed', failureReason: resultDesc }
      await payments.write(rows)

      logger.warn('daraja_payment_failed', {
        id: payment.id,
        reference: payment.reference,
        resultCode,
        resultDesc,
      })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    logger.error('daraja_callback_error', { error: String(error) })
    return NextResponse.json({ ok: true }) // Always 200 to Safaricom
  }
}

/**
 * GET /api/payments/daraja/callback
 *
 * Health check for the callback endpoint.
 */
export async function GET() {
  return NextResponse.json({ status: 'ok', endpoint: 'daraja-callback' })
}
