export type PaymentMethod = 'mpesa' | 'card'
export type PaymentStatus = 'pending' | 'paid' | 'failed'

export interface PaymentIntent {
  id: string
  purpose: string
  reference: string
  amountUSD: number
  method: PaymentMethod
  status: PaymentStatus
  createdAt: string
  universityId?: string
  universityName?: string
  applicationId?: string
}

export const FEE_PRESETS: { purpose: string; amountUSD: number }[] = [
  { purpose: 'Application fee', amountUSD: 25 },
  { purpose: 'Visa processing', amountUSD: 50 },
  { purpose: 'Accommodation deposit', amountUSD: 100 },
  { purpose: 'Document courier', amountUSD: 15 },
]

function makeId() {
  return `pay-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function buildReference(purpose: string): string {
  const code = purpose
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 3) || 'PAY'
  const n = Math.floor(1000 + Math.random() * 9000)
  return `EL-${code}-${n}`
}

export function createPaymentIntent(input: {
  purpose: string
  amountUSD: number
  method: PaymentMethod
  universityId?: string
  universityName?: string
  applicationId?: string
}): PaymentIntent {
  if (input.amountUSD <= 0) throw new Error('Amount must be greater than zero')
  return {
    id: makeId(),
    purpose: input.purpose,
    reference: buildReference(input.purpose),
    amountUSD: input.amountUSD,
    method: input.method,
    status: 'pending',
    createdAt: new Date().toISOString(),
    universityId: input.universityId,
    universityName: input.universityName,
    applicationId: input.applicationId,
  }
}

export function confirmPayment(payment: PaymentIntent): PaymentIntent {
  if (payment.status === 'paid') return payment
  return { ...payment, status: 'paid' }
}

export function failPayment(payment: PaymentIntent): PaymentIntent {
  return { ...payment, status: 'failed' }
}
