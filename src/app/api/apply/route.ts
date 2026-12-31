import { NextRequest, NextResponse } from 'next/server'
import { addApplication } from '@/lib/leads'
import { logger } from '@/lib/logger'
import { sendNotification, resolveProvider, type EmailAttachment } from '@/lib/notify'
import { getUniversityContact } from '@/lib/leadsOutbox'
import { getUploadBuffer } from '@/lib/uploadStore'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'

export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.contact)
  if (blocked) return blocked
  try {
    const body = await req.json()
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const country = typeof body.country === 'string' ? body.country.trim() : ''
    const university = typeof body.university === 'string' ? body.university.trim() : ''
    const program = typeof body.program === 'string' ? body.program.trim() : ''
    const intake = typeof body.intake === 'string' ? body.intake.trim() : ''
    const universityId = typeof body.universityId === 'string' ? body.universityId.trim() : ''
    const documents = Array.isArray(body.documents)
      ? (body.documents as unknown[])
          .filter((d): d is string => typeof d === 'string')
          .map((d) => d.trim())
          .filter(Boolean)
          .slice(0, 20)
      : []
    const requiredDocuments = Array.isArray(body.requiredDocuments) ? body.requiredDocuments : undefined

    if (!name || !email || !university || !program) {
      return NextResponse.json({ error: 'Please complete all required fields.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const record = {
      id: `APP-${Date.now()}`,
      name,
      email,
      phone,
      country,
      university,
      program,
      intake,
      universityId: universityId || undefined,
      documents: documents.length > 0 ? documents : undefined,
      requiredDocuments,
      createdAt: new Date().toISOString(),
    }
    await addApplication(record)

    // Resolve uploaded document IDs into real attachments for the university email.
    // Uploads are capped at 8MB each by /api/upload; cap the combined email too.
    const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024
    const attachments: EmailAttachment[] = []
    let attachmentBytes = 0
    for (const id of documents) {
      if (attachmentBytes >= MAX_ATTACHMENT_BYTES) break
      const upload = await getUploadBuffer(id)
      if (!upload || attachmentBytes + upload.buffer.length > MAX_ATTACHMENT_BYTES) continue
      attachments.push({
        filename: upload.meta.originalName,
        content: upload.buffer,
        contentType: upload.meta.mimeType,
      })
      attachmentBytes += upload.buffer.length
    }
    const attachedNames = attachments.map((a) => a.filename)
    logger.info('application_email_attachments', { id: record.id, count: attachments.length, names: attachedNames })

    await sendNotification({
      channel: 'email',
      to: email,
      subject: 'Application received — East African Universities',
      body: `Hi ${name}, we received your application to ${university} (${program}, ${intake}).${documents.length > 0 ? ` ${documents.length} document${documents.length === 1 ? '' : 's'} received.` : ''} Track it from your East African Universities dashboard.`,
    })
    if (resolveProvider() === 'smtp') {
      const contact = universityId ? getUniversityContact(universityId) : null
      const adminEmail = process.env.ADMIN_EMAIL?.trim()
      if (contact) {
        await sendNotification({
          channel: 'email',
          to: contact.email,
          replyTo: email,
          subject: `New application — ${name} (${university}, ${program})`,
          body: `A student applied via East African Universities.\n\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ''}${country ? `\nCountry: ${country}` : ''}\nUniversity: ${university}\nProgram: ${program}\nIntake: ${intake || 'Not specified'}${documents.length > 0 ? `\nDocuments: ${documents.join(', ')}` : ''}${attachedNames.length > 0 ? `\nAttached files: ${attachedNames.join(', ')}` : ''}${documents.length > attachedNames.length ? '\n\nSome documents could not be attached; open the admin dashboard to export the full record.' : ''}\n\nReply to this email to contact the student directly, or open the admin dashboard to export the full record (${record.id}).`,
          attachments,
        })
      } else if (adminEmail) {
        // No verified contact email for this university: route it to the site admin
        // so the lead is not lost until the directory is updated.
        await sendNotification({
          channel: 'email',
          to: adminEmail,
          replyTo: email,
          subject: `Application needs routing — ${name} (${university})`,
          body: `A student applied to ${university}, but no verified university contact email is on file.\n\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ''}${country ? `\nCountry: ${country}` : ''}\nUniversity: ${university}${universityId ? ` (${universityId})` : ''}\nProgram: ${program}\nIntake: ${intake || 'Not specified'}${documents.length > 0 ? `\nDocuments: ${documents.join(', ')}` : ''}${attachedNames.length > 0 ? `\nAttached files: ${attachedNames.join(', ')}` : ''}${documents.length > attachedNames.length ? '\n\nSome documents could not be attached; open the admin dashboard to export the full record.' : ''}\n\nPlease forward this application to the university or add their official email to src/data/universities.ts. Reply to this email to contact the student directly. Record: ${record.id}.`,
          attachments,
        })
        logger.info('application_routed_to_admin', {
          id: record.id,
          university,
          universityId,
          adminEmail,
          attachments: attachments.length,
        })
      }
    }
    logger.info('application_submitted', { id: record.id, university, program, universityId })
    return NextResponse.json({ ok: true, id: record.id })
  } catch (error) {
    logger.error('application_submit_failed', { error: String(error) })
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
