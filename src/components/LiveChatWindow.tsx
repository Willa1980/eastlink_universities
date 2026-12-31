'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { ChatMessage } from '@/lib/chatStore'

interface UniInfo {
  name: string
  city: string
  country: string
  logo?: string
  contact?: { email?: string; phone?: string; website?: string }
  registrationInfo: {
    deadlines: { label: string; date: string }[]
    feeSchedule?: { undergraduate: string; postgraduate: string }
    feeNote?: string
  }
}

interface LiveChatWindowProps {
  conversationId: string
  studentId: string
  studentName: string
  staffInitials?: string
  staffName?: string
  university?: UniInfo
}

export default function LiveChatWindow({
  conversationId,
  studentId,
  studentName,
  staffInitials = 'ST',
  university,
}: LiveChatWindowProps) {
  const t = useTranslations('Ui.chat')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const msgIdsRef = useRef<Set<string>>(new Set())
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchMessages = useCallback(async (reset = false) => {
    try {
      const res = await fetch(
        `/api/chat/conversations/${conversationId}/messages?reader=student`,
      )
      if (!res.ok) return
      const data = await res.json()
      const msgs: ChatMessage[] = data.messages || []
      if (reset) {
        msgIdsRef.current.clear()
        msgs.forEach((m) => msgIdsRef.current.add(m.id))
        setMessages(msgs)
        return
      }
      const newMsgs = msgs.filter((m) => !msgIdsRef.current.has(m.id))
      if (newMsgs.length > 0) {
        newMsgs.forEach((m) => msgIdsRef.current.add(m.id))
        setMessages((prev) => [...prev, ...newMsgs].sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1)))
      }
    } catch { /* silent */ }
  }, [conversationId])

  useEffect(() => {
    const kick = setTimeout(() => fetchMessages(true), 0)
    pollRef.current = setInterval(() => fetchMessages(false), 4000)
    return () => { clearTimeout(kick); if (pollRef.current) clearInterval(pollRef.current) }
  }, [fetchMessages])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || sending) return
    setSending(true)
    setInput('')
    try {
      const res = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: studentId,
          senderRole: 'student',
          senderName: studentName,
          body: text,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const msg: ChatMessage = data.message
        msgIdsRef.current.add(msg.id)
        setMessages((prev) => [...prev, msg].sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1)))
      }
    } catch { /* retry on next poll */ }
    finally { setSending(false) }
  }

  const formatTime = (iso: string) => {
    try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }
    catch { return '' }
  }

  const quickQuestions = [
    t('q1'),
    t('q2'),
    t('q3'),
    t('q4'),
    t('q5'),
  ]

  return (
    <>
      {/* Registration Info Panel */}
      {university && (
        <div className="border-b border-outline-variant/20 bg-surface/60">
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="flex w-full items-center justify-between px-container-margin py-2.5 text-left"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-[#D4A853]">info</span>
              <span className="text-xs font-semibold text-on-surface">
                {university.name} — {t('regInfo')}
              </span>
            </div>
            <span className={`material-symbols-outlined text-[16px] text-on-surface-variant transition-transform ${showInfo ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>
          {showInfo && (
            <div className="px-container-margin pb-4 pt-1 animate-fade-in">
              <div className="rounded-xl border border-outline-variant/20 bg-surface/80 p-4 space-y-3">
                {/* Location & Type */}
                <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  {university.city}, {university.country}
                </div>

                {/* Deadlines */}
                {university.registrationInfo.deadlines.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-label-caps uppercase tracking-wider text-on-surface-variant/60 mb-1">
                      {t('keyDates')}
                    </h4>
                    <div className="space-y-1">
                      {university.registrationInfo.deadlines.map((d) => (
                        <div key={d.label} className="flex items-center justify-between text-xs">
                          <span className="text-on-surface-variant">{d.label}</span>
                          <span className="font-semibold text-on-surface">{d.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fees */}
                {university.registrationInfo.feeSchedule && (
                  <div>
                    <h4 className="text-[10px] font-label-caps uppercase tracking-wider text-on-surface-variant/60 mb-1">
                      {t('appFees')}
                    </h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">{t('undergraduate')}</span>
                        <span className="font-semibold text-on-surface">
                          {university.registrationInfo.feeSchedule.undergraduate}
                        </span>
                      </div>
                      {university.registrationInfo.feeSchedule.postgraduate && (
                        <div className="flex justify-between">
                          <span className="text-on-surface-variant">{t('postgraduate')}</span>
                          <span className="font-semibold text-on-surface">
                            {university.registrationInfo.feeSchedule.postgraduate}
                          </span>
                        </div>
                      )}
                    </div>
                    {university.registrationInfo.feeNote && (
                      <p className="mt-1 text-[10px] text-on-surface-variant/60">
                        {university.registrationInfo.feeNote}
                      </p>
                    )}
                  </div>
                )}

                {/* Contact */}
                {university.contact && (
                  <div>
                    <h4 className="text-[10px] font-label-caps uppercase tracking-wider text-on-surface-variant/60 mb-1">
                      {t('contact')}
                    </h4>
                    <div className="space-y-1 text-xs">
                      {university.contact.email && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[12px]">email</span>
                          {university.contact.email}
                        </div>
                      )}
                      {university.contact.phone && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[12px]">phone</span>
                          {university.contact.phone}
                        </div>
                      )}
                      {university.contact.website && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[12px]">language</span>
                          {university.contact.website}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 px-container-margin py-4 flex flex-col gap-3 overflow-y-auto pb-44">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-on-surface-variant/60">
            <span className="material-symbols-outlined text-[32px] mb-2">chat_bubble_outline</span>
            <p className="text-sm">{t('start')}</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isUser = msg.senderRole === 'student'
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
              style={{ animationDelay: `${Math.min(i * 60, 300)}ms` }}
            >
              {!isUser && (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 mr-2 shadow-sm"
                  style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}
                >
                  <span className="text-[11px] font-label-caps text-[#D4A853]">{staffInitials}</span>
                </div>
              )}
              <div className={`max-w-[80%] ${isUser ? 'order-1' : 'order-2'}`}>
                <div className={
                  isUser
                    ? 'bg-gradient-to-br from-[#D4A853] to-[#b8913a] text-[#0a1628] px-4 py-3 rounded-2xl rounded-br-sm shadow-lg'
                    : 'bg-surface-container-low/80 backdrop-blur-sm text-on-surface px-4 py-3 rounded-2xl rounded-bl-sm border border-outline-variant/10 shadow-md'
                }>
                  <p className="font-body-md text-body-md whitespace-pre-wrap">{msg.body}</p>
                </div>
                <span className={`text-[10px] font-label-caps text-on-surface-variant/50 mt-1 block ${isUser ? 'text-right' : 'text-left'}`}>
                  {formatTime(msg.createdAt)}
                  {isUser && msg.readAt && <span className="ml-1.5 text-[#22c55e]">{t('seen')}</span>}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick questions */}
      {messages.length <= 1 && (
        <div className="fixed bottom-[calc(8rem+env(safe-area-inset-bottom,0px))] left-0 right-0 px-container-margin">
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
            {quickQuestions.map((q) => (
              <button
                key={q}
                onClick={() => { setInput(q) }}
                className="shrink-0 rounded-full border border-outline-variant/30 bg-surface/80 backdrop-blur-sm px-3 py-1.5 text-[11px] text-on-surface-variant hover:bg-surface-variant transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 bg-surface/80 backdrop-blur-md border-t border-outline-variant/20 px-container-margin py-3">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend() }}
          className="flex items-center gap-2 bg-surface-container-low/80 backdrop-blur-sm border border-outline-variant/20 rounded-2xl px-4 py-2 shadow-lg focus-within:border-[#D4A853]/50 focus-within:ring-2 focus-within:ring-[#D4A853]/20 transition-all duration-300"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('typeMessage')}
            className="flex-1 bg-transparent border-none focus:ring-0 font-body-md text-body-md outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4A853] to-[#b8913a] text-[#0a1628] flex items-center justify-center shrink-0 shadow-lg shadow-[#D4A853]/25 hover:shadow-xl hover:shadow-[#D4A853]/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[20px]">
              {sending ? 'hourglass_empty' : 'send'}
            </span>
          </button>
        </form>
      </div>
    </>
  )
}
