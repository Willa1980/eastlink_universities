import { NextRequest, NextResponse } from 'next/server'
import { getConversation, updateConversation, markMessagesRead } from '@/lib/chatStore'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import { logger } from '@/lib/logger'

/**
 * PATCH /api/chat/conversations/[id]
 *
 * Update a conversation: close it, mark as read, etc.
 * Body: { status?: 'open'|'closed', markRead?: 'student'|'admin' }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const conv = await getConversation(id)
    if (!conv) {
      return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 })
    }

    const admin = isAdminUser(user)
    if (!admin && conv.studentId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Only admins may change the conversation status.
    if (body.status === 'open' || body.status === 'closed') {
      if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      await updateConversation(id, { status: body.status })
    }

    // Readers can only mark messages read for their own role.
    const markRead = admin ? 'admin' : 'student'
    if (body.markRead === 'student' || body.markRead === 'admin') {
      await markMessagesRead(id, markRead)
    }

    const updated = await getConversation(id)
    return NextResponse.json({ conversation: updated })
  } catch (error) {
    logger.error('chat_conversation_patch_error', { conversationId: id, error: String(error) })
    return NextResponse.json({ error: 'Could not update conversation.' }, { status: 500 })
  }
}

/**
 * GET /api/chat/conversations/[id]
 *
 * Get a single conversation by ID.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const conv = await getConversation(id)
    if (!conv) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    if (!isAdminUser(user) && conv.studentId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return NextResponse.json({ conversation: conv })
  } catch (error) {
    logger.error('chat_conversation_get_error', { conversationId: id, error: String(error) })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
