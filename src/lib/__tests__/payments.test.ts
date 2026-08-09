import { describe, it, expect, vi } from 'vitest'
import {
  buildReference,
  confirmPayment,
  createPaymentIntent,
  failPayment,
  FEE_PRESETS,
  type PaymentIntent,
} from '@/lib/payments'

describe('buildReference', () => {
  it('derives a 3-letter code from the purpose letters', () => {
    expect(buildReference('Application fee').startsWith('EL-APP-')).toBe(true)
    expect(buildReference('Visa processing').startsWith('EL-VIS-')).toBe(true)
  })

  it('falls back to PAY when the purpose has no letters', () => {
    expect(buildReference('1234 5678').startsWith('EL-PAY-')).toBe(true)
  })

  it('always emits a 4-digit numeric suffix', () => {
    const ref = buildReference('Accommodation deposit')
    const n = Number(ref.split('-')[2])
    expect(Number.isInteger(n)).toBe(true)
    expect(n).toBeGreaterThanOrEqual(1000)
    expect(n).toBeLessThanOrEqual(9999)
  })
})

describe('createPaymentIntent', () => {
  it('creates a pending intent with an id, reference and iso timestamp', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-01T12:00:00Z'))
    const intent = createPaymentIntent({ purpose: 'Application fee', amountUSD: 25, method: 'mpesa' })
    expect(intent.status).toBe('pending')
    expect(intent.method).toBe('mpesa')
    expect(intent.amountUSD).toBe(25)
    expect(intent.id.startsWith('pay-')).toBe(true)
    expect(intent.reference.startsWith('EL-APP-')).toBe(true)
    expect(intent.createdAt).toBe('2026-03-01T12:00:00.000Z')
    vi.useRealTimers()
  })

  it('rejects non-positive amounts', () => {
    expect(() => createPaymentIntent({ purpose: 'Application fee', amountUSD: 0, method: 'card' })).toThrow('Amount must be greater than zero')
    expect(() => createPaymentIntent({ purpose: 'Application fee', amountUSD: -5, method: 'card' })).toThrow()
  })

  it('carries the university and application association through the intent', () => {
    const intent = createPaymentIntent({
      purpose: 'Application fee',
      amountUSD: 25,
      method: 'mpesa',
      universityId: 'uon',
      universityName: 'University of Nairobi',
      applicationId: 'APP-0001',
    })
    expect(intent.universityId).toBe('uon')
    expect(intent.universityName).toBe('University of Nairobi')
    expect(intent.applicationId).toBe('APP-0001')
    expect(confirmPayment(intent)).toMatchObject({
      universityId: 'uon',
      applicationId: 'APP-0001',
    })
  })

  it('omits the association fields when not provided', () => {
    const intent = createPaymentIntent({ purpose: 'Application fee', amountUSD: 25, method: 'card' })
    expect(intent.universityId).toBeUndefined()
    expect(intent.universityName).toBeUndefined()
    expect(intent.applicationId).toBeUndefined()
  })
})

describe('payment lifecycle', () => {
  const intent: PaymentIntent = {
    id: 'pay-test-1',
    purpose: 'Visa processing',
    reference: 'EL-VIS-1234',
    amountUSD: 50,
    method: 'mpesa',
    status: 'pending',
    createdAt: '2026-03-01T12:00:00.000Z',
  }

  it('confirmPayment marks a pending payment as paid', () => {
    expect(confirmPayment(intent).status).toBe('paid')
  })

  it('confirmPayment is idempotent on an already-paid payment', () => {
    const paid = confirmPayment(intent)
    expect(confirmPayment(paid).status).toBe('paid')
  })

  it('failPayment marks a payment as failed', () => {
    expect(failPayment(intent).status).toBe('failed')
  })
})

describe('FEE_PRESETS', () => {
  it('contains unique, positive, integer USD amounts', () => {
    const purposes = FEE_PRESETS.map((p) => p.purpose)
    expect(new Set(purposes).size).toBe(purposes.length)
    for (const p of FEE_PRESETS) {
      expect(p.amountUSD).toBeGreaterThan(0)
      expect(Number.isInteger(p.amountUSD)).toBe(true)
    }
  })
})
