import { NextRequest, NextResponse } from 'next/server'
import { getScholarshipById } from '@/data/scholarships'
import { getVisaCountry } from '@/data/visa'
import { sendNotification } from '@/lib/notify'
import { logger } from '@/lib/logger'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'

export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.contact)
  if (blocked) return blocked
  try {
    const body = await req.json()
    const email = typeof body.email === 'string' ? body.email.trim() : ''

    const scholarshipId = typeof body.scholarshipId === 'string' ? body.scholarshipId : ''

    if (scholarshipId) {
      const scholarship = getScholarshipById(scholarshipId)
      if (!scholarship) {
        return NextResponse.json({ error: 'Scholarship not found.' }, { status: 404 })
      }

      await sendNotification({
        channel: 'email',
        to: email || 'student@eastafricanuniversities.education',
        subject: `Deadline reminder: ${scholarship.name}`,
        body: `Don't forget — ${scholarship.name} (${scholarship.provider}) closes on ${scholarship.deadline}. Apply here: ${scholarship.applyLink}`,
      })

      logger.info('reminder_set', { scholarshipId })
      return NextResponse.json({ ok: true })
    }

    const visaCountry = typeof body.visaCountry === 'string' ? body.visaCountry.trim() : ''
    const expiryDate = typeof body.expiryDate === 'string' ? body.expiryDate.trim() : ''
    const documentNumber = typeof body.documentNumber === 'string' ? body.documentNumber.trim() : ''

    if (visaCountry && expiryDate) {
      const country = getVisaCountry(visaCountry)
      const countryName = country?.name ?? visaCountry
      await sendNotification({
        channel: 'email',
        to: email || 'student@eastafricanuniversities.education',
        subject: `Visa expiry reminder: ${countryName}`,
        body: `Your ${countryName} visa expires on ${expiryDate}.${
          documentNumber ? ` Document number: ${documentNumber}.` : ''
        } Start the renewal process at least 3 months before expiry.`,
      })

      logger.info('visa_reminder_set', { visaCountry, expiryDate })
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'scholarshipId or visaCountry + expiryDate required.' }, { status: 400 })
  } catch (error) {
    logger.error('reminder_failed', { error: String(error) })
    return NextResponse.json({ error: 'Could not set reminder.' }, { status: 500 })
  }
}