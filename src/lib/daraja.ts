import 'server-only'

import { logger } from './logger'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DarajaConfig {
  consumerKey: string
  consumerSecret: string
  passkey: string
  shortCode: string
  callbackUrl: string
  baseUrl: string
}

export interface StkPushRequest {
  phone: string          // MSISDN, e.g. "254712345678"
  amount: number         // integer KES
  accountRef: string     // max 12 chars, used as AccountReference
  description: string    // max 13 chars, used as TransactionDesc
}

export interface StkPushResponse {
  merchantRequestId: string
  checkoutRequestId: string
  responseCode: string
  responseDescription: string
  customerMessage: string
}

export interface DarajaCallback {
  stkCallback: {
    merchantRequestId: string
    checkoutRequestId: string
    resultCode: number
    resultDesc: string
    callbackMetadata?: {
      Item: Array<{ Name: string; Value: string | number }>
    }
  }
}

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

function env(name: string, fallback = ''): string {
  return (process.env[name] || '').trim() || fallback
}

export function getDarajaConfig(): DarajaConfig | null {
  const consumerKey = env('DARAJA_CONSUMER_KEY')
  const consumerSecret = env('DARAJA_CONSUMER_SECRET')
  if (!consumerKey || !consumerSecret) return null

  return {
    consumerKey,
    consumerSecret,
    passkey: env('DARAJA_PASSKEY'),
    shortCode: env('DARAJA_SHORT_CODE', '174379'),
    callbackUrl: env('DARAJA_CALLBACK_URL', 'https://example.com/api/payments/daraja/callback'),
    baseUrl: env('DARAJA_BASE_URL', 'https://sandbox.safaricom.co.ke'),
  }
}

export function isDarajaEnabled(): boolean {
  return getDarajaConfig() !== null
}

// ---------------------------------------------------------------------------
// OAuth token
// ---------------------------------------------------------------------------

let cachedToken: { value: string; expiresAt: number } | null = null

export async function getAccessToken(config?: DarajaConfig): Promise<string | null> {
  const cfg = config ?? getDarajaConfig()
  if (!cfg) return null

  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value
  }

  const credentials = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString('base64')
  try {
    const res = await fetch(`${cfg.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      method: 'GET',
      headers: { Authorization: `Basic ${credentials}` },
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      logger.error('daraja_token_failed', { status: res.status })
      return null
    }
    const data = (await res.json()) as { access_token: string; expires_in: string }
    cachedToken = {
      value: data.access_token,
      expiresAt: Date.now() + (Number(data.expires_in) - 60) * 1000, // buffer 60s
    }
    return cachedToken.value
  } catch (error) {
    logger.error('daraja_token_error', { error: String(error) })
    return null
  }
}

// ---------------------------------------------------------------------------
// STK Push (Lipa Na M-Pesa Online)
// ---------------------------------------------------------------------------

function generateTimestamp(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

function generatePassword(shortCode: string, passkey: string, timestamp: string): string {
  const raw = `${shortCode}${passkey}${timestamp}`
  return Buffer.from(raw).toString('base64')
}

export async function initiateStkPush(
  request: StkPushRequest,
  config?: DarajaConfig,
): Promise<StkPushResponse | null> {
  const cfg = config ?? getDarajaConfig()
  if (!cfg) {
    logger.warn('daraja_stkpush_skipped', { reason: 'Daraja not configured' })
    return null
  }

  const token = await getAccessToken(cfg)
  if (!token) {
    logger.error('daraja_stkpush_no_token', {})
    return null
  }

  const timestamp = generateTimestamp()
  const password = generatePassword(cfg.shortCode, cfg.passkey, timestamp)

  // Normalize phone: strip leading + or 0, ensure country code
  let phone = request.phone.replace(/[^0-9]/g, '')
  if (phone.startsWith('0')) phone = '254' + phone.slice(1)
  if (!phone.startsWith('254')) phone = '254' + phone

  const body = {
    BusinessShortCode: cfg.shortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(request.amount),
    PartyA: phone,
    PartyB: cfg.shortCode,
    PhoneNumber: phone,
    CallBackURL: cfg.callbackUrl,
    AccountReference: request.accountRef.slice(0, 12),
    TransactionDesc: request.description.slice(0, 13),
  }

  try {
    const res = await fetch(`${cfg.baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })

    const data = (await res.json()) as StkPushResponse
    logger.info('daraja_stkpush_sent', {
      CheckoutRequestID: data.checkoutRequestId,
      ResponseCode: data.responseCode,
      phone,
      amount: request.amount,
    })
    return data
  } catch (error) {
    logger.error('daraja_stkpush_error', { error: String(error), phone })
    return null
  }
}

// ---------------------------------------------------------------------------
// Mock STK Push (for sandbox without real Safaricom credentials)
// ---------------------------------------------------------------------------

export function mockStkPush(request: StkPushRequest): StkPushResponse {
  const checkoutId = `ws_CO_${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  logger.info('daraja_mock_stkpush', { CheckoutRequestID: checkoutId, phone: request.phone })
  return {
    merchantRequestId: `mr-${Date.now()}`,
    checkoutRequestId: checkoutId,
    responseCode: '0',
    responseDescription: 'Success. Request accepted for processing',
    customerMessage: 'Success. Request accepted for processing',
  }
}

// ---------------------------------------------------------------------------
// Mock callback (simulates Safaricom calling back after STK push)
// ---------------------------------------------------------------------------

export function mockDarajaCallback(
  checkoutRequestId: string,
  resultCode: 0 | 1032 = 0,
): DarajaCallback {
  return {
    stkCallback: {
      merchantRequestId: `mr-${Date.now()}`,
      checkoutRequestId,
      resultCode,
      resultDesc: resultCode === 0 ? 'The service request is processed successfully.' : 'Request cancelled by user.',
      callbackMetadata: resultCode === 0
        ? {
            Item: [
              { Name: 'Amount', Value: 1 as string | number },
              { Name: 'MpesaReceiptNumber', Value: `QHH${Date.now().toString().slice(-8)}` },
              { Name: 'Balance', Value: '' },
              { Name: 'TransactionDate', Value: Date.now() as string | number },
              { Name: 'PhoneNumber', Value: 254700000000 as string | number },
            ],
          }
        : undefined,
    },
  }
}
