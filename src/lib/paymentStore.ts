import 'server-only'

import { createListRepository } from './fileStore'
import type { PaymentIntent } from './payments'

export interface StoredPayment extends PaymentIntent {
  payerEmail?: string
  payerName?: string
  /** Id of the signed-in user who initiated the payment */
  payerUserId?: string
  /** Daraja STK push checkout request ID (set while awaiting callback) */
  checkoutRequestId?: string
  /** M-Pesa receipt number (set on successful callback) */
  mpesaReceipt?: string
  /** Timestamp when the payment was confirmed by the gateway */
  paidAt?: string
  /** Reason for failure (Daraja resultCode !== 0) */
  failureReason?: string
}

const payments = createListRepository<StoredPayment>('payments.json')

export async function listPayments(): Promise<StoredPayment[]> {
  const rows = await payments.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function addPayment(record: StoredPayment): Promise<StoredPayment> {
  return payments.add(record)
}
