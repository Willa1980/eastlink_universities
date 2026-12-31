import { NextRequest, NextResponse } from 'next/server'
import { listMessages, addMessage, markMessagesRead, getConversation } from '@/lib/chatStore'
import { sendNotification } from '@/lib/notify'
import { universities } from '@/data/universities'
import { logger } from '@/lib/logger'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import { appBaseUrl } from '@/lib/appUrl'
import { sendPushToUser } from '@/lib/push'

async function authorizeConversation(id: string) {
  const user = await getApiUser()
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  const conv = await getConversation(id)
  if (!conv) return { error: NextResponse.json({ error: 'Conversation not found.' }, { status: 404 }) }
  const admin = isAdminUser(user)
  if (!admin && conv.studentId !== user.id) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }
  return { user, conv, admin }
}

/**
 * GET /api/chat/conversations/[id]/messages
 *
 * Returns all messages in a conversation.
 * Query: ?reader=student|admin — ignored; the reader role is derived from the session.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const auth = await authorizeConversation(id)
  if (auth.error) return auth.error

  try {
    const msgs = await listMessages(id)
    await markMessagesRead(id, auth.admin ? 'admin' : 'student')
    return NextResponse.json({ messages: msgs })
  } catch (error) {
    logger.error('chat_messages_get_error', { conversationId: id, error: String(error) })
    return NextResponse.json({ messages: [] })
  }
}

/**
 * POST /api/chat/conversations/[id]/messages
 *
 * Send a message. When a student sends, notify the university via email.
 * The sender identity and role are taken from the session, never the body.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.chat)
  if (blocked) return blocked
  const { id } = await params
  const auth = await authorizeConversation(id)
  if (auth.error) return auth.error

  try {
    const body = await req.json()
    const messageBody = String(body.body || '').trim()
    const senderRole = auth.admin ? 'admin' : 'student'
    const senderId = auth.user.id
    const senderName = auth.admin ? (auth.user.name || 'Staff') : (auth.user.name || 'Student')

    if (!messageBody) {
      return NextResponse.json({ error: 'Message body is required.' }, { status: 400 })
    }

    const msg = await addMessage({
      conversationId: id,
      senderId,
      senderRole,
      senderName,
      body: messageBody,
    })

    // Notify university when student sends a message
    if (senderRole === 'student') {
      const conv = auth.conv
      if (conv?.universityId) {
        const uni = universities.find((u) => u.id === conv.universityId)
        if (uni?.contact?.email) {
          await sendNotification({
            channel: 'email',
            to: uni.contact.email,
            subject: `New message from ${senderName} — ${conv.universityName || conv.subject}`,
            body: [
              `${senderName} sent a message in conversation: ${conv.subject}`,
              '',
              `"${messageBody}"`,
              '',
              `Reply at: ${appBaseUrl()}/admin/messages`,
            ].join('\n'),
          })
        }
      }
    }

    // Notify the student when staff replies.
    if (senderRole === 'admin') {
      const conv = auth.conv
      await sendPushToUser(conv.studentId, {
        title: conv.universityName || 'New reply',
        body: messageBody.slice(0, 120),
        url: '/messages',
      }).catch(() => {})
    }

    return NextResponse.json({ message: msg }, { status: 201 })
  } catch (error) {
    logger.error('chat_messages_post_error', { conversationId: id, error: String(error) })
    return NextResponse.json({ error: 'Could not send message.' }, { status: 500 })
  }
}
