export interface MrzField {
  key: string
  label: string
  value: string
  ok: boolean
  detail: string
}

export interface MrzCheck {
  name: string
  ok: boolean
  detail: string
}

export interface MrzVerification {
  format: 'TD1' | 'TD2' | 'TD3' | null
  overall: 'valid' | 'warning' | 'invalid'
  fields: MrzField[]
  checks: MrzCheck[]
  documentNumber: string
  issuer: string
  nationality: string
  dob: string | null
  sex: string | null
  expiry: string | null
}

const CHAR_VALUE: Record<string, number> = {}
for (let i = 0; i <= 9; i++) CHAR_VALUE[String(i)] = i
for (let i = 0; i < 26; i++) CHAR_VALUE[String.fromCharCode(65 + i)] = 10 + i
CHAR_VALUE['<'] = 0

const WEIGHTS = [7, 3, 1]

export function mrzCharValue(ch: string): number {
  const v = CHAR_VALUE[ch.toUpperCase()]
  return v === undefined ? -1 : v
}

export function computeCheckDigit(input: string): number | null {
  let sum = 0
  for (let i = 0; i < input.length; i++) {
    const v = mrzCharValue(input[i])
    if (v < 0) return null
    sum += v * WEIGHTS[i % 3]
  }
  return sum % 10
}

export function verifyCheckDigit(input: string, checkDigitChar: string): boolean {
  const expected = computeCheckDigit(input)
  if (expected === null) return false
  const cd = mrzCharValue(checkDigitChar)
  return cd === expected
}

function twoDigitYearToDate(yy: string, mm: string, dd: string, preferFuture: boolean): Date | null {
  const y = parseInt(yy, 10)
  const m = parseInt(mm, 10)
  const d = parseInt(dd, 10)
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return null
  if (m < 1 || m > 12 || d < 1 || d > 31) return null
  const currentYear = new Date().getFullYear()
  let century = preferFuture ? 2000 : 1900
  if (preferFuture && y < currentYear - 2000 - 50) century = 2100
  if (!preferFuture && y > currentYear - 1900) century = 1900
  const date = new Date(Date.UTC(century + y, m - 1, d))
  if (date.getUTCDate() !== d || date.getUTCMonth() !== m - 1) return null
  return date
}

function formatDateIso(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null
}

function cleanLines(raw: string): string[] {
  return raw
    .toUpperCase()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
}

function detectFormat(lines: string[]): 'TD1' | 'TD2' | 'TD3' | null {
  if (lines.length === 3 && lines.every((l) => l.length === 30)) return 'TD1'
  if (lines.length === 2 && lines.every((l) => l.length === 36)) return 'TD2'
  if (lines.length === 2 && lines.every((l) => l.length === 44)) return 'TD3'
  return null
}

function isValidDateString(s: string): boolean {
  return /^\d{6}$/.test(s)
}

export function verifyMrz(raw: string): MrzVerification {
  const lines = cleanLines(raw)
  const format = detectFormat(lines)
  const checks: MrzCheck[] = []
  const fields: MrzField[] = []

  const empty: MrzVerification = {
    format: null,
    overall: 'invalid',
    fields: [],
    checks: [{ name: 'structure', ok: false, detail: 'Expected 2 lines of 36 (visa), 2 lines of 44 (passport) or 3 lines of 30 (ID).' }],
    documentNumber: '',
    issuer: '',
    nationality: '',
    dob: null,
    sex: null,
    expiry: null,
  }

  if (!format || lines.length === 0) {
    return { ...empty, fields: [] }
  }

  const pushField = (key: string, label: string, value: string, ok: boolean, detail: string) => {
    fields.push({ key, label, value, ok, detail })
  }

  if (format === 'TD2') {
    const [l1, l2] = lines
    const docNumber = l1.slice(5, 14)
    const docCd = l1[14]
    const dobRaw = l2.slice(0, 6)
    const dobCd = l2[6]
    const sex = l2[7]
    const expiryRaw = l2.slice(8, 14)
    const expiryCd = l2[14]
    const nationality = l2.slice(15, 18)
    const optional = l2.slice(18, 29)
    const compositeCd = l2[29]

    const docOk = verifyCheckDigit(docNumber, docCd)
    checks.push({
      name: 'documentNumber',
      ok: docOk,
      detail: docOk ? `Document number check digit valid.` : `Document number check digit mismatch.`,
    })
    pushField('documentNumber', 'Document number', docNumber, docOk, docOk ? 'Check digit valid' : 'Check digit invalid')

    const dobOk = isValidDateString(dobRaw) && verifyCheckDigit(dobRaw, dobCd)
    checks.push({
      name: 'dob',
      ok: dobOk,
      detail: dobOk ? 'Date of birth check digit valid.' : 'Date of birth check digit invalid.',
    })
    const dobDate = isValidDateString(dobRaw) ? twoDigitYearToDate(dobRaw.slice(0, 2), dobRaw.slice(2, 4), dobRaw.slice(4, 6), false) : null
    pushField('dob', 'Date of birth', dobRaw, !!dobDate, formatDateIso(dobDate) ?? 'Unparseable date')

    const expiryOk = isValidDateString(expiryRaw) && verifyCheckDigit(expiryRaw, expiryCd)
    checks.push({
      name: 'expiry',
      ok: expiryOk,
      detail: expiryOk ? 'Expiry date check digit valid.' : 'Expiry date check digit invalid.',
    })
    const expiryDate = isValidDateString(expiryRaw) ? twoDigitYearToDate(expiryRaw.slice(0, 2), expiryRaw.slice(2, 4), expiryRaw.slice(4, 6), true) : null
    pushField('expiry', 'Date of expiry', expiryRaw, !!expiryDate, formatDateIso(expiryDate) ?? 'Unparseable date')

    const compositeInput = docNumber + docCd + dobRaw + dobCd + expiryRaw + expiryCd + optional
    const compositeOk = verifyCheckDigit(compositeInput, compositeCd)
    checks.push({
      name: 'composite',
      ok: compositeOk,
      detail: compositeOk ? 'Composite check digit valid.' : 'Composite check digit mismatch.',
    })

    const issuer = l1.slice(2, 5)
    pushField('issuer', 'Issuing state', issuer, /^[A-Z]{3}$/.test(issuer), '3-letter country code')
    pushField('nationality', 'Nationality', nationality, /^[A-Z]{3}$/.test(nationality), '3-letter country code')
    pushField('sex', 'Sex', sex, ['M', 'F', '<'].includes(sex), sex === '<' ? 'Unspecified' : 'M / F')

    return {
      format,
      overall: checks.every((c) => c.ok) ? 'valid' : 'invalid',
      fields,
      checks,
      documentNumber: docNumber,
      issuer,
      nationality,
      dob: formatDateIso(dobDate),
      sex: sex === '<' ? null : sex,
      expiry: formatDateIso(expiryDate),
    }
  }

  if (format === 'TD3') {
    const [l1, l2] = lines
    const docNumber = l2.slice(0, 9)
    const docCd = l2[9]
    const nationality = l2.slice(10, 13)
    const dobRaw = l2.slice(13, 19)
    const dobCd = l2[19]
    const sex = l2[20]
    const expiryRaw = l2.slice(21, 27)
    const expiryCd = l2[27]
    const personal = l2.slice(28, 42)
    const personalCd = l2[42]
    const compositeCd = l2[43]

    const docOk = verifyCheckDigit(docNumber, docCd)
    checks.push({ name: 'documentNumber', ok: docOk, detail: docOk ? 'Document number check digit valid.' : 'Document number check digit mismatch.' })
    pushField('documentNumber', 'Document number', docNumber, docOk, docOk ? 'Check digit valid' : 'Check digit invalid')

    const dobOk = isValidDateString(dobRaw) && verifyCheckDigit(dobRaw, dobCd)
    checks.push({ name: 'dob', ok: dobOk, detail: dobOk ? 'Date of birth check digit valid.' : 'Date of birth check digit invalid.' })
    const dobDate = isValidDateString(dobRaw) ? twoDigitYearToDate(dobRaw.slice(0, 2), dobRaw.slice(2, 4), dobRaw.slice(4, 6), false) : null
    pushField('dob', 'Date of birth', dobRaw, !!dobDate, formatDateIso(dobDate) ?? 'Unparseable date')

    const expiryOk = isValidDateString(expiryRaw) && verifyCheckDigit(expiryRaw, expiryCd)
    checks.push({ name: 'expiry', ok: expiryOk, detail: expiryOk ? 'Expiry date check digit valid.' : 'Expiry date check digit invalid.' })
    const expiryDate = isValidDateString(expiryRaw) ? twoDigitYearToDate(expiryRaw.slice(0, 2), expiryRaw.slice(2, 4), expiryRaw.slice(4, 6), true) : null
    pushField('expiry', 'Date of expiry', expiryRaw, !!expiryDate, formatDateIso(expiryDate) ?? 'Unparseable date')

    const personalOk = personal.replace(/</g, '') === '' || verifyCheckDigit(personal, personalCd)
    checks.push({ name: 'personal', ok: personalOk, detail: personalOk ? 'Personal number check digit valid.' : 'Personal number check digit mismatch.' })

    const compositeInput = docNumber + docCd + dobRaw + dobCd + expiryRaw + expiryCd + personal + personalCd
    const compositeOk = verifyCheckDigit(compositeInput, compositeCd)
    checks.push({ name: 'composite', ok: compositeOk, detail: compositeOk ? 'Composite check digit valid.' : 'Composite check digit mismatch.' })

    const issuer = l1.slice(2, 5)
    const name = l1.slice(5).replace(/</g, ' ').trim()
    pushField('issuer', 'Issuing state', issuer, /^[A-Z]{3}$/.test(issuer), '3-letter country code')
    pushField('name', 'Holder name', name, name.length > 0, 'Primary identifier')
    pushField('nationality', 'Nationality', nationality, /^[A-Z]{3}$/.test(nationality), '3-letter country code')
    pushField('sex', 'Sex', sex, ['M', 'F', '<'].includes(sex), sex === '<' ? 'Unspecified' : 'M / F')

    return {
      format,
      overall: checks.every((c) => c.ok) ? 'valid' : 'invalid',
      fields,
      checks,
      documentNumber: docNumber,
      issuer,
      nationality,
      dob: formatDateIso(dobDate),
      sex: sex === '<' ? null : sex,
      expiry: formatDateIso(expiryDate),
    }
  }

  const [l1, l2] = lines
  const docNumber = l1.slice(5, 14)
  const docCd = l1[14]
  const dobRaw = l2.slice(0, 6)
  const dobCd = l2[6]
  const sex = l2[7]
  const expiryRaw = l2.slice(8, 14)
  const expiryCd = l2[14]
  const nationality = l2.slice(15, 18)
  const optional = l2.slice(18, 29)
  const compositeCd = l2[29]

  const docOk = verifyCheckDigit(docNumber, docCd)
  checks.push({ name: 'documentNumber', ok: docOk, detail: docOk ? 'Document number check digit valid.' : 'Document number check digit mismatch.' })
  pushField('documentNumber', 'Document number', docNumber, docOk, docOk ? 'Check digit valid' : 'Check digit invalid')

  const dobOk = isValidDateString(dobRaw) && verifyCheckDigit(dobRaw, dobCd)
  checks.push({ name: 'dob', ok: dobOk, detail: dobOk ? 'Date of birth check digit valid.' : 'Date of birth check digit invalid.' })
  const dobDate = isValidDateString(dobRaw) ? twoDigitYearToDate(dobRaw.slice(0, 2), dobRaw.slice(2, 4), dobRaw.slice(4, 6), false) : null
  pushField('dob', 'Date of birth', dobRaw, !!dobDate, formatDateIso(dobDate) ?? 'Unparseable date')

  const expiryOk = isValidDateString(expiryRaw) && verifyCheckDigit(expiryRaw, expiryCd)
  checks.push({ name: 'expiry', ok: expiryOk, detail: expiryOk ? 'Expiry date check digit valid.' : 'Expiry date check digit invalid.' })
  const expiryDate = isValidDateString(expiryRaw) ? twoDigitYearToDate(expiryRaw.slice(0, 2), expiryRaw.slice(2, 4), expiryRaw.slice(4, 6), true) : null
  pushField('expiry', 'Date of expiry', expiryRaw, !!expiryDate, formatDateIso(expiryDate) ?? 'Unparseable date')

  const compositeInput = docNumber + docCd + dobRaw + dobCd + expiryRaw + expiryCd + optional
  const compositeOk = verifyCheckDigit(compositeInput, compositeCd)
  checks.push({ name: 'composite', ok: compositeOk, detail: compositeOk ? 'Composite check digit valid.' : 'Composite check digit mismatch.' })

  const issuer = l1.slice(2, 5)
  const name = lines[2].replace(/</g, ' ').trim()
  pushField('issuer', 'Issuing state', issuer, /^[A-Z]{3}$/.test(issuer), '3-letter country code')
  pushField('name', 'Holder name', name, name.length > 0, 'Primary identifier')
  pushField('nationality', 'Nationality', nationality, /^[A-Z]{3}$/.test(nationality), '3-letter country code')
  pushField('sex', 'Sex', sex, ['M', 'F', '<'].includes(sex), sex === '<' ? 'Unspecified' : 'M / F')

  return {
    format,
    overall: checks.every((c) => c.ok) ? 'valid' : 'invalid',
    fields,
    checks,
    documentNumber: docNumber,
    issuer,
    nationality,
    dob: formatDateIso(dobDate),
    sex: sex === '<' ? null : sex,
    expiry: formatDateIso(expiryDate),
  }
}

export function expiryValidity(expiryIso: string | null): { status: 'expired' | 'warning' | 'valid' | 'missing'; monthsLeft: number | null } {
  if (!expiryIso) return { status: 'missing', monthsLeft: null }
  const expiry = new Date(expiryIso + 'T00:00:00Z')
  const now = new Date()
  const months = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
  if (months < 0) return { status: 'expired', monthsLeft: Math.floor(months) }
  if (months < 6) return { status: 'warning', monthsLeft: Math.floor(months) }
  return { status: 'valid', monthsLeft: Math.floor(months) }
}