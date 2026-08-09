'use client'

import { useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import type { ChatMessage } from '@/data/messages'

interface ConversationInfo {
  from: string
  fromInitials: string
}

const replies: { match: RegExp; reply: string }[] = [
  { match: /scholarship|financial aid|funding|fee|tuition/i, reply: 'For scholarships, our Financial Aid Office awards merit-based awards of 20–50% tuition for East African students. I can email you the 2026/27 application form — would you like that?' },
  { match: /requirement|entry|qualif|grade|kcse|acsee/i, reply: 'Typical entry requires a strong pass in national exams (KCSE C+ or equivalent) plus subject-specific minimums for competitive programs. I can share the full requirement list with you.' },
  { match: /deadline|when|date|intake/i, reply: 'Applications for the September intake close on March 31, with early admission on December 15. Late applications are considered on a rolling basis where space allows.' },
  { match: /accommodat|hostel|housing|stay/i, reply: 'We offer on-campus hostels plus verified private housing nearby. The accommodation application is separate from admission and opens two months before term.' },
  { match: /cost|expensive|budget|afford/i, reply: 'Tuition varies by faculty, and living costs in the city are manageable on a student budget. Our finance office can help you build a cost plan — shall I send the breakdown?' },
  { match: /documents|papers|transcript|certificate/i, reply: 'Please prepare academic transcripts, national exam results, a copy of your ID/passport and two reference letters. Uploads can be done directly in the applicant portal.' },
  { match: /career|job|employment|future/i, reply: 'Our career centre reports strong outcomes for graduates, with internship placements arranged across the region. I can connect you with an alumnus in your field.' },
]

const fallbackReplies = [
  'That is a great question. Let me confirm with the admissions office and get back to you with accurate details.',
  'Understood. I would suggest visiting the relevant university page on EastLink for verified program information, or I can send you our brochure.',
  'Happy to help with that. Could you share a bit more about your background so I can tailor the advice?',
]

export default function ChatWindow({
  initialMessages,
  conv,
}: {
  initialMessages: ChatMessage[]
  conv: ConversationInfo
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const autoReply = (text: string): string => {
    const hit = replies.find((r) => r.match.test(text))
    if (hit) return hit.reply
    return fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)]
  }

  const handleSend = () => {
    const text = input.trim()
    if (!text || typing) return
    const now = new Date()
    const timestamp = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, text, sender: 'user', timestamp }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          text: autoReply(text),
          sender: 'university',
          timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        },
      ])
      setTyping(false)
    }, 1200)
  }

  return (
    <>
      <div ref={scrollRef} className="flex-1 px-container-margin py-4 flex flex-col gap-3 overflow-y-auto pb-36">
        {messages.map((msg, i) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {msg.sender === 'university' && (
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 mr-2 shadow-sm"
                   style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                <span className="text-[11px] font-label-caps text-[#D4A853]">{conv.fromInitials}</span>
              </div>
            )}
            <div className={`max-w-[80%] ${msg.sender === 'user' ? 'order-1' : 'order-2'}`}>
              <div className={
                msg.sender === 'user'
                  ? 'bg-gradient-to-br from-[#D4A853] to-[#b8913a] text-[#0a1628] px-4 py-3 rounded-2xl rounded-br-sm shadow-lg'
                  : 'bg-surface-container-low/80 backdrop-blur-sm text-on-surface px-4 py-3 rounded-2xl rounded-bl-sm border border-outline-variant/10 shadow-md'
              }>
                <p className="font-body-md text-body-md">{msg.text}</p>
                {msg.attachment && (
                  <Link href={msg.attachment.url} target="_blank" rel="noopener noreferrer">
                    <div className={`mt-2 flex items-center gap-2 p-2 rounded-lg hover:opacity-80 transition-opacity ${
                      msg.sender === 'user' ? 'bg-[#0a1628]/10' : 'bg-surface/50'
                    }`}>
                      <span className="material-symbols-outlined text-[18px]">description</span>
                      <span className="text-label-caps text-label-caps underline">{msg.attachment.name}</span>
                    </div>
                  </Link>
                )}
              </div>
              <span className={`text-[10px] font-label-caps text-on-surface-variant/50 mt-1 block ${
                msg.sender === 'user' ? 'text-right' : 'text-left'
              }`}>{msg.timestamp}</span>
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex items-center gap-2 px-1 animate-fade-in">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                 style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
              <span className="text-[11px] font-label-caps text-[#D4A853]">{conv.fromInitials}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-surface-container-low/60 px-4 py-2.5 rounded-2xl rounded-bl-sm border border-outline-variant/10">
              <span className="w-2 h-2 rounded-full bg-[#D4A853]/60 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-[#D4A853]/60 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-[#D4A853]/60 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 bg-surface/80 backdrop-blur-md border-t border-outline-variant/20 px-container-margin py-3">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend() }}
          className="flex items-center gap-2 bg-surface-container-low/80 backdrop-blur-sm border border-outline-variant/20 rounded-2xl px-4 py-2 shadow-lg focus-within:border-[#D4A853]/50 focus-within:ring-2 focus-within:ring-[#D4A853]/20 transition-all duration-300"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none focus:ring-0 font-body-md text-body-md outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4A853] to-[#b8913a] text-[#0a1628] flex items-center justify-center shrink-0 shadow-lg shadow-[#D4A853]/25 hover:shadow-xl hover:shadow-[#D4A853]/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
          </button>
        </form>
      </div>
    </>
  )
}
