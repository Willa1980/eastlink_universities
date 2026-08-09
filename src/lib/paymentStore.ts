import 'server-only'

import { createListRepository } from './fileStore'
import type { PaymentIntent } from './payments'

export interface StoredPayment extends PaymentIntent {
  payerEmail?: string
  payerName?: string
}

const payments = createListRepository<StoredPayment>('payments.json')

export async function listPayments(): Promise<StoredPayment[]> {
  const rows = await payments.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function addPayment(record: StoredPayment): Promise<StoredPayment> {
  return payments.add(record)
}
