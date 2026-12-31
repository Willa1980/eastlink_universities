import { NextRequest, NextResponse } from 'next/server'
import {
  listConversations,
  createConversation,
  findConversationByStudentAndUniversity,
  addMessage,
} from '@/lib/chatStore'
import { sendNotification } from '@/lib/notify'
import { logger } from '@/lib/logger'
import { universities } from '@/data/universities'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import { appBaseUrl } from '@/lib/appUrl'

function buildWelcomeMessage(uniName: string, studentName: string): string {
  const uni = universities.find((u) => u.name === uniName)
  const deadlines = uni?.academicCalendar?.slice(0, 2)
  const feeSchedule = uni?.feeSchedule

  const lines = [
    `Dear ${studentName},`,
    '',
    `Welcome to ${uniName} Admissions! Thank you for reaching out.`,
    '',
    'Here is a quick overview of our registration process:',
    '',
    '1. Submit your application online with required documents (academic transcripts, national exam results, ID/passport, reference letters).',
    '2. Pay the application fee.',
    '3. Applications are reviewed by the admissions committee.',
    '4. You will receive an admission decision via email.',
  ]

  if (deadlines && deadlines.length > 0) {
    lines.push('')
    lines.push('Key dates:')
    deadlines.forEach((d) => lines.push(`  - ${d.label}: ${d.date}`))
  }

  if (feeSchedule) {
    lines.push('')
    lines.push(`Application fees: Undergraduate — ${feeSchedule.undergraduate}`)
    if (feeSchedule.postgraduate) {
      lines.push(`Postgraduate — ${feeSchedule.postgraduate}`)
    }
  }

  if (uni?.contact?.email) {
    lines.push('')
    lines.push(`For detailed inquiries, you can also email us at: ${uni.contact.email}`)
  }

  lines.push('')
  lines.push('How can we help you today?')

  return lines.join('\n')
}

/**
 * GET /api/chat/conversations
 *
 * Returns conversations. Students see only their own; admins see all.
 * Query params: ?studentId=xxx, ?all=true, ?universityId=xxx
 */
export async function GET(req: NextRequest) {
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const universityId = req.nextUrl.searchParams.get('universityId')

  try {
    let convs = await listConversations()
    if (!isAdminUser(user)) {
      convs = convs.filter((c) => c.studentId === user.id)
    }
    if (universityId) {
      convs = convs.filter((c) => c.universityId === universityId)
    }
    return NextResponse.json({ conversations: convs })
  } catch (error) {
    logger.error('chat_conversations_get_error', { error: String(error) })
    return NextResponse.json({ conversations: [] })
  }
}

/**
 * POST /api/chat/conversations
 *
 * Create a new conversation for a specific university.
 * Sends an automatic welcome message with registration details.
 * Body: { studentId, studentName, studentEmail, subject, universityId, universityName }
 */
export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.chat)
  if (blocked) return blocked
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const studentId = user.id
    const studentName = user.name
    const studentEmail = user.email
    const subject = String(body.subject || '').trim()
    const universityId = String(body.universityId || '').trim()
    const universityName = String(body.universityName || '').trim()

    if (!universityId) {
      return NextResponse.json(
        { error: 'universityId is required.' },
        { status: 400 },
      )
    }

    // Return existing open conversation with this student + university
    const existing = await findConversationByStudentAndUniversity(studentId, universityId)
    if (existing) {
      return NextResponse.json({ conversation: existing, created: false })
    }

    const conv = await createConversation({
      studentId,
      studentName: studentName || 'Student',
      studentEmail: studentEmail || '',
      subject: subject || `Admissions — ${universityName}`,
      universityId,
      universityName: universityName || '',
    })

    // Send auto welcome message from the university
    const welcomeBody = buildWelcomeMessage(universityName, studentName)
    await addMessage({
      conversationId: conv.id,
      senderId: `uni-${universityId}`,
      senderRole: 'admin',
      senderName: `${universityName} Admissions`,
      body: welcomeBody,
    })

    // Send email notification to university admissions
    const uni = universities.find((u) => u.id === universityId)
    if (uni?.contact?.email) {
      await sendNotification({
        channel: 'email',
        to: uni.contact.email,
        subject: `New student inquiry from ${studentName} — ${universityName}`,
        body: [
          `${studentName} (${studentEmail}) started a new conversation about ${subject || universityName}.`,
          '',
          'Message:',
          welcomeBody,
          '',
          `Reply at: ${appBaseUrl()}/admin/messages`,
        ].join('\n'),
      })
    }

    logger.info('chat_conversation_created', { id: conv.id, studentId, universityId })

    // Re-fetch to get the welcome message included
    const updated = await listConversations()
    const freshConv = updated.find((c) => c.id === conv.id) || conv

    return NextResponse.json({ conversation: freshConv, created: true }, { status: 201 })
  } catch (error) {
    logger.error('chat_conversations_post_error', { error: String(error) })
    return NextResponse.json({ error: 'Could not create conversation.' }, { status: 500 })
  }
}
