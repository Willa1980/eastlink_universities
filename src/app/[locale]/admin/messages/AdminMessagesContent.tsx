'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import type { Conversation, ChatMessage } from '@/lib/chatStore'

interface AdminMessagesContentProps {
  adminUser: { id: string; name: string; email: string; role: string }
}

export default function AdminMessagesContent({ adminUser }: AdminMessagesContentProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const msgIdsRef = useRef<Set<string>>(new Set())

  // Fetch all conversations
  const fetchConvs = useCallback(async () => {
    try {
      const res = await fetch('/api/chat/conversations?all=true')
      if (res.ok) {
        const data = await res.json()
        setConversations(data.conversations || [])
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const kick = setTimeout(fetchConvs, 0)
    const convPoll = setInterval(fetchConvs, 8000)
    return () => { clearTimeout(kick); clearInterval(convPoll) }
  }, [fetchConvs])

  // Fetch messages for active conversation
  const fetchMessages = useCallback(async (reset = false) => {
    if (!activeConv) return
    try {
      const res = await fetch(`/api/chat/conversations/${activeConv.id}/messages?reader=admin`)
      if (res.ok) {
        const data = await res.json()
        const msgs: ChatMessage[] = data.messages || []
        if (reset) {
          msgIdsRef.current.clear()
          msgs.forEach((m) => msgIdsRef.current.add(m.id))
          setMessages(msgs)
        } else {
          const newMsgs = msgs.filter((m) => !msgIdsRef.current.has(m.id))
          if (newMsgs.length > 0) {
            newMsgs.forEach((m) => msgIdsRef.current.add(m.id))
            setMessages((prev) => [...prev, ...newMsgs].sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1)))
          }
        }
        fetchConvs()
      }
    } catch { /* ignore */ }
  }, [activeConv, fetchConvs])

  useEffect(() => {
    if (!activeConv) return
    msgIdsRef.current.clear()
    const kick = setTimeout(() => fetchMessages(true), 0)
    pollRef.current = setInterval(() => fetchMessages(false), 3000)
    return () => {
      clearTimeout(kick)
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [activeConv, fetchMessages])

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const selectConversation = (conv: Conversation) => {
    setActiveConv(conv)
    msgIdsRef.current.clear()
    setMessages([])
  }

  const handleSend = async () => {
    if (!activeConv || !input.trim() || sending) return
    const text = input.trim()
    setSending(true)
    setInput('')
    try {
      const res = await fetch(`/api/chat/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: adminUser.id,
          senderRole: 'admin',
          senderName: adminUser.name || 'Staff',
          body: text,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const msg: ChatMessage = data.message
        msgIdsRef.current.add(msg.id)
        setMessages((prev) => [...prev, msg].sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1)))
        fetchConvs()
      }
    } catch { /* retry on next poll */ }
    finally { setSending(false) }
  }

  const handleClose = async () => {
    if (!activeConv) return
    await fetch(`/api/chat/conversations/${activeConv.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'closed' }),
    })
    setActiveConv(null)
    fetchConvs()
  }

  const handleReopen = async () => {
    if (!activeConv) return
    await fetch(`/api/chat/conversations/${activeConv.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'open' }),
    })
    fetchConvs()
  }

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    } catch { return '' }
  }

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso)
      const now = new Date()
      if (d.toDateString() === now.toDateString()) return formatTime(iso)
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } catch { return '' }
  }

  const openConvs = conversations.filter((c) => c.status === 'open')
  const closedConvs = conversations.filter((c) => c.status === 'closed')

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface/85 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link href="/en/admin" className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-surface-variant transition-colors">
            <span className="material-symbols-outlined text-on-surface-variant">arrow_back</span>
          </Link>
          <div className="flex-1">
            <h1 className="font-headline-sm text-headline-sm text-on-surface">Student Messages</h1>
            <p className="text-xs text-on-surface-variant">
              {openConvs.length} open, {closedConvs.length} closed
            </p>
          </div>
          <span className="material-symbols-outlined text-[#D4A853]">support_agent</span>
        </div>
      </div>

      <div className="flex" style={{ height: 'calc(100vh - 56px)' }}>
        {/* Sidebar: conversation list */}
        <div className={`${activeConv ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-outline-variant/20 overflow-y-auto`}>
          {conversations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-on-surface-variant/60">
              <span className="material-symbols-outlined text-[40px] mb-3">inbox</span>
              <p className="text-sm text-center">No conversations yet. Messages from students will appear here.</p>
            </div>
          )}

          {openConvs.length > 0 && (
            <div className="px-3 pt-3">
              <h3 className="text-[10px] font-label-caps uppercase tracking-wider text-on-surface-variant/60 px-1 mb-1">
                Open ({openConvs.length})
              </h3>
            </div>
          )}
          {openConvs.map((conv) => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv)}
              className={`flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-variant/50 ${
                activeConv?.id === conv.id ? 'bg-primary/10 border-r-2 border-primary' : ''
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D4A853]/30 to-[#D4A853]/10 text-xs font-bold text-[#D4A853]">
                {conv.studentName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-sm text-on-surface">{conv.studentName}</span>
                  <span className="shrink-0 text-[10px] text-on-surface-variant">{formatDate(conv.lastMessageAt)}</span>
                </div>
                <span className="text-[10px] text-[#D4A853] font-label-caps">{conv.universityName || conv.subject}</span>
                <p className="truncate text-xs text-on-surface-variant/70 mt-0.5">
                  {conv.lastMessagePreview || 'No messages yet'}
                </p>
              </div>
              {conv.unreadByAdmin > 0 && (
                <span className="shrink-0 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#D4A853] text-[10px] font-bold text-[#0a1628]">
                  {conv.unreadByAdmin}
                </span>
              )}
            </button>
          ))}

          {closedConvs.length > 0 && (
            <div className="px-3 pt-3 mt-2 border-t border-outline-variant/20">
              <h3 className="text-[10px] font-label-caps uppercase tracking-wider text-on-surface-variant/60 px-1 mb-1">
                Closed ({closedConvs.length})
              </h3>
            </div>
          )}
          {closedConvs.map((conv) => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv)}
              className="flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-variant/50 opacity-60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-on-surface-variant/10 text-xs font-bold text-on-surface-variant">
                {conv.studentName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm text-on-surface">{conv.studentName}</span>
                  <span className="shrink-0 text-[10px] text-on-surface-variant">{formatDate(conv.lastMessageAt)}</span>
                </div>
                <p className="truncate text-xs text-on-surface-variant/70 mt-0.5">{conv.lastMessagePreview}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Main: chat view */}
        <div className={`${activeConv ? 'flex' : 'hidden md:flex'} flex-1 flex-col`}>
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center text-on-surface-variant/50">
              <span className="material-symbols-outlined text-[48px] mb-3">forum</span>
              <p className="text-sm">Select a conversation to start replying</p>
            </div>
          ) : (
            <>
              {/* Conversation header */}
              <div className="flex items-center gap-3 border-b border-outline-variant/20 bg-surface/80 px-4 py-3">
                <button onClick={() => setActiveConv(null)} className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-variant">
                  <span className="material-symbols-outlined text-on-surface-variant">arrow_back</span>
                </button>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D4A853]/30 to-[#D4A853]/10 text-xs font-bold text-[#D4A853]">
                  {activeConv.studentName.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-on-surface truncate">{activeConv.studentName}</h3>
                  <p className="text-[10px] text-on-surface-variant">{activeConv.studentEmail} &middot; {activeConv.universityName || activeConv.subject}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-label-caps ${
                  activeConv.status === 'open' ? 'bg-[#22c55e]/10 text-[#22c55e]' : 'bg-on-surface-variant/10 text-on-surface-variant'
                }`}>
                  {activeConv.status}
                </span>
                {activeConv.status === 'open' ? (
                  <button onClick={handleClose} className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold text-on-surface-variant hover:bg-surface-variant transition-colors">
                    Close
                  </button>
                ) : (
                  <button onClick={handleReopen} className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold text-primary hover:bg-primary/10 transition-colors">
                    Reopen
                  </button>
                )}
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-on-surface-variant/50">
                    <p className="text-xs">No messages yet</p>
                  </div>
                )}
                {messages.map((msg) => {
                  const isAdmin = msg.senderRole === 'admin'
                  return (
                    <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] ${isAdmin ? 'order-1' : 'order-2'}`}>
                        <div className={`px-4 py-2.5 rounded-2xl ${
                          isAdmin
                            ? 'bg-primary text-on-primary rounded-br-sm'
                            : 'bg-surface-variant text-on-surface rounded-bl-sm'
                        }`}>
                          {!isAdmin && (
                            <p className="text-[10px] font-label-caps text-[#D4A853] mb-1">{msg.senderName}</p>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                        </div>
                        <span className={`text-[10px] text-on-surface-variant/50 mt-1 block ${isAdmin ? 'text-right' : 'text-left'}`}>
                          {formatTime(msg.createdAt)}
                          {isAdmin && msg.readAt && <span className="ml-1 text-[#22c55e]">seen</span>}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Reply input */}
              {activeConv.status === 'open' && (
                <div className="border-t border-outline-variant/20 bg-surface/80 backdrop-blur-md px-4 py-3">
                  <form onSubmit={(e) => { e.preventDefault(); handleSend() }}
                    className="flex items-center gap-2 bg-surface-variant/50 border border-outline-variant/20 rounded-xl px-3 py-2 focus-within:border-primary/50 transition-all">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your reply..."
                      className="flex-1 bg-transparent text-sm outline-none"
                    />
                    <button type="submit" disabled={!input.trim() || sending}
                      className="h-8 w-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0 disabled:opacity-50 transition-all">
                      <span className="material-symbols-outlined text-[16px]">{sending ? 'hourglass_empty' : 'send'}</span>
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
