import 'server-only'

import { createListRepository, createJsonStore } from './fileStore'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Conversation {
  id: string
  studentId: string
  studentName: string
  studentEmail: string
  subject: string
  universityId?: string
  universityName?: string
  status: 'open' | 'closed'
  createdAt: string
  lastMessageAt: string
  lastMessagePreview: string
  unreadByAdmin: number
  unreadByStudent: number
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  senderRole: 'student' | 'admin'
  senderName: string
  body: string
  createdAt: string
  readAt?: string
}

// ---------------------------------------------------------------------------
// Stores
// ---------------------------------------------------------------------------

const conversations = createListRepository<Conversation>('conversations.json')
const messagesRepo = createListRepository<ChatMessage>('chat-messages.json')

// ---------------------------------------------------------------------------
// Conversations
// ---------------------------------------------------------------------------

export async function listConversations(): Promise<Conversation[]> {
  const rows = await conversations.list()
  return rows.sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1))
}

export async function listOpenConversations(): Promise<Conversation[]> {
  const all = await listConversations()
  return all.filter((c) => c.status === 'open')
}

export async function getConversation(id: string): Promise<Conversation | undefined> {
  return conversations.get(id)
}

export async function findConversationByStudentAndUniversity(
  studentId: string,
  universityId: string,
): Promise<Conversation | undefined> {
  const all = await conversations.list()
  return all.find(
    (c) => c.studentId === studentId && c.universityId === universityId && c.status === 'open',
  )
}

export async function createConversation(input: {
  studentId: string
  studentName: string
  studentEmail: string
  subject: string
  universityId?: string
  universityName?: string
}): Promise<Conversation> {
  const now = new Date().toISOString()
  const conv: Conversation = {
    id: `conv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    studentId: input.studentId,
    studentName: input.studentName,
    studentEmail: input.studentEmail,
    subject: input.subject,
    universityId: input.universityId,
    universityName: input.universityName,
    status: 'open',
    createdAt: now,
    lastMessageAt: now,
    lastMessagePreview: '',
    unreadByAdmin: 0,
    unreadByStudent: 0,
  }
  return conversations.add(conv)
}

export async function updateConversation(
  id: string,
  patch: Partial<Pick<Conversation, 'status' | 'unreadByAdmin' | 'unreadByStudent' | 'lastMessageAt' | 'lastMessagePreview'>>,
): Promise<boolean> {
  return conversations.update(id, patch)
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export async function listMessages(conversationId: string): Promise<ChatMessage[]> {
  const all = await messagesRepo.list()
  return all
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1))
}

export async function addMessage(input: {
  conversationId: string
  senderId: string
  senderRole: 'student' | 'admin'
  senderName: string
  body: string
}): Promise<ChatMessage> {
  const msg: ChatMessage = {
    id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    conversationId: input.conversationId,
    senderId: input.senderId,
    senderRole: input.senderRole,
    senderName: input.senderName,
    body: input.body,
    createdAt: new Date().toISOString(),
  }
  await messagesRepo.add(msg)

  const preview = input.body.length > 80 ? input.body.slice(0, 77) + '...' : input.body
  await conversations.update(input.conversationId, {
    lastMessageAt: msg.createdAt,
    lastMessagePreview: preview,
  })

  const conv = await conversations.get(input.conversationId)
  if (conv) {
    if (input.senderRole === 'student') {
      await conversations.update(input.conversationId, {
        unreadByAdmin: (conv.unreadByAdmin || 0) + 1,
      })
    } else {
      await conversations.update(input.conversationId, {
        unreadByStudent: (conv.unreadByStudent || 0) + 1,
      })
    }
  }

  return msg
}

export async function markMessagesRead(
  conversationId: string,
  readerRole: 'student' | 'admin',
): Promise<number> {
  const all = await messagesRepo.list()
  const now = new Date().toISOString()
  let count = 0
  for (const msg of all) {
    if (
      msg.conversationId === conversationId &&
      msg.senderRole !== readerRole &&
      !msg.readAt
    ) {
      msg.readAt = now
      count++
    }
  }
  if (count > 0) {
    const store = createJsonStore<ChatMessage[]>('chat-messages.json', [])
    await store.write(all)
  }

  if (readerRole === 'admin') {
    await conversations.update(conversationId, { unreadByAdmin: 0 })
  } else {
    await conversations.update(conversationId, { unreadByStudent: 0 })
  }

  return count
}
