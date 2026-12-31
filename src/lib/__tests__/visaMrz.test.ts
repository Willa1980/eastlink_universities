import { describe, it, expect } from 'vitest'
import { computeCheckDigit, verifyMrz, expiryValidity } from '../visaMrz'

function buildTD2(opts: { doc?: string; dob?: string; expiry?: string; sex?: string; nat?: string; issuer?: string } = {}) {
  const doc = opts.doc ?? '123456789'
  const dob = opts.dob ?? '850101'
  const expiry = opts.expiry ?? '300101'
  const sex = opts.sex ?? 'M'
  const nat = opts.nat ?? 'RWA'
  const issuer = opts.issuer ?? 'RWA'

  const docCd = computeCheckDigit(doc)!
  const dobCd = computeCheckDigit(dob)!
  const expiryCd = computeCheckDigit(expiry)!
  const optional = '<<<<<<<<<<<'
  const composite = computeCheckDigit(doc + docCd + dob + dobCd + expiry + expiryCd + optional)!

  const l1 = `VD${issuer}${doc}${docCd}${'<'.repeat(21)}`
  const l2 = `${dob}${dobCd}${sex}${expiry}${expiryCd}${nat}${optional}${composite}${'<'.repeat(6)}`
  return `${l1}\n${l2}`
}

function buildTD3(opts: { doc?: string; dob?: string; expiry?: string; sex?: string; nat?: string; issuer?: string } = {}) {
  const doc = opts.doc ?? '123456789'
  const dob = opts.dob ?? '850101'
  const expiry = opts.expiry ?? '300101'
  const sex = opts.sex ?? 'M'
  const nat = opts.nat ?? 'RWA'
  const issuer = opts.issuer ?? 'RWA'

  const docCd = computeCheckDigit(doc)!
  const dobCd = computeCheckDigit(dob)!
  const expiryCd = computeCheckDigit(expiry)!
  const personal = '12345678901234'
  const personalCd = computeCheckDigit(personal)!
  const composite = computeCheckDigit(doc + docCd + dob + dobCd + expiry + expiryCd + personal + personalCd)!

  const l1 = `P${issuer}${'SURNAME'.padEnd(40, '<')}`
  const l2 = `${doc}${docCd}${nat}${dob}${dobCd}${sex}${expiry}${expiryCd}${personal}${personalCd}${composite}`
  return `${l1}\n${l2}`
}

function buildTD1(opts: { doc?: string; dob?: string; expiry?: string; sex?: string; nat?: string; issuer?: string } = {}) {
  const doc = opts.doc ?? '123456789'
  const dob = opts.dob ?? '850101'
  const expiry = opts.expiry ?? '300101'
  const sex = opts.sex ?? 'M'
  const nat = opts.nat ?? 'RWA'
  const issuer = opts.issuer ?? 'RWA'

  const docCd = computeCheckDigit(doc)!
  const dobCd = computeCheckDigit(dob)!
  const expiryCd = computeCheckDigit(expiry)!
  const optional = '<<<<<<<<<<<'
  const composite = computeCheckDigit(doc + docCd + dob + dobCd + expiry + expiryCd + optional)!

  const l1 = `ID${issuer}${doc}${docCd}${'<'.repeat(15)}`
  const l2 = `${dob}${dobCd}${sex}${expiry}${expiryCd}${nat}${optional}${composite}`
  const l3 = 'NAME'.padEnd(30, '<')
  return `${l1}\n${l2}\n${l3}`
}

describe('computeCheckDigit', () => {
  it('validates the ICAO example weight scheme', () => {
    expect(computeCheckDigit('123456789')).toBe(7)
  })

  it('handles letters and fillers', () => {
    expect(computeCheckDigit('AB<<123')).toBe(computeCheckDigit('AB<<123'))
    expect(computeCheckDigit('<<<<<<<<<')).toBe(0)
  })
})

describe('verifyMrz TD2 (visa sticker)', () => {
  const mrz = buildTD2()

  it('detects TD2 and passes all checks', () => {
    const r = verifyMrz(mrz)
    expect(r.format).toBe('TD2')
    expect(r.overall).toBe('valid')
    expect(r.checks.every((c) => c.ok)).toBe(true)
    expect(r.documentNumber).toBe('123456789')
    expect(r.issuer).toBe('RWA')
    expect(r.nationality).toBe('RWA')
    expect(r.dob).toBe('1985-01-01')
    expect(r.expiry).toBe('2030-01-01')
  })

  it('rejects a tampered document number', () => {
    const tampered = mrz.replace('123456789', '123456780')
    const r = verifyMrz(tampered)
    expect(r.overall).toBe('invalid')
    expect(r.checks.find((c) => c.name === 'documentNumber')!.ok).toBe(false)
  })

  it('rejects an invalid composite check digit', () => {
    const lines = mrz.split('\n')
    const compositePos = 29
    const cdChar = lines[1][compositePos]
    const swapped = cdChar === '0' ? '1' : '0'
    const tampered = lines[1].slice(0, compositePos) + swapped + lines[1].slice(compositePos + 1)
    const r = verifyMrz(lines[0] + '\n' + tampered)
    expect(r.checks.find((c) => c.name === 'composite')!.ok).toBe(false)
  })

  it('accepts lowercase input', () => {
    const r = verifyMrz(mrz.toLowerCase())
    expect(r.overall).toBe('valid')
  })
})

describe('verifyMrz TD3 (passport)', () => {
  it('passes all checks', () => {
    const r = verifyMrz(buildTD3())
    expect(r.format).toBe('TD3')
    expect(r.overall).toBe('valid')
    expect(r.checks.find((c) => c.name === 'personal')!.ok).toBe(true)
  })
})

describe('verifyMrz TD1 (national ID)', () => {
  it('passes all checks', () => {
    const r = verifyMrz(buildTD1())
    expect(r.format).toBe('TD1')
    expect(r.overall).toBe('valid')
  })
})

describe('verifyMrz structure', () => {
  it('returns invalid for malformed input', () => {
    const r = verifyMrz('not an mrz at all')
    expect(r.format).toBeNull()
    expect(r.overall).toBe('invalid')
  })

  it('returns invalid for mixed line lengths', () => {
    const r = verifyMrz('ABC\n123456')
    expect(r.format).toBeNull()
  })
})

describe('expiryValidity', () => {
  it('flags expired documents', () => {
    expect(expiryValidity('2020-01-01').status).toBe('expired')
  })

  it('flags documents expiring within 6 months', () => {
    const soon = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString().slice(0, 10)
    expect(expiryValidity(soon).status).toBe('warning')
  })

  it('accepts documents valid beyond 6 months', () => {
    expect(expiryValidity('2035-01-01').status).toBe('valid')
  })

  it('handles missing expiry', () => {
    expect(expiryValidity(null).status).toBe('missing')
  })
})