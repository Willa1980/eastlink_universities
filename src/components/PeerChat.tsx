'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { makeMessageId, nowTime, peerGreetings, pickPeerReply } from '@/data/chat'
import type { PeerMessage, StudentPeer } from '@/data/chat'
import { useDataTr } from './DataI18nProvider'

export default function PeerChat({ peer }: { peer: StudentPeer }) {
  const t = useTranslations('Ui.ai')
  const td = useDataTr()
  const [messages, setMessages] = useState<PeerMessage[]>([
    { id: `${peer.id}-welcome`, text: td(peerGreetings[peer.id] ?? ''), sender: 'peer', timestamp: 'now' },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const push = () => {
    const cleaned = input.trim()
    if (!cleaned || typing) return
    setMessages((prev) => [
      ...prev,
      { id: makeMessageId('u'), text: cleaned, sender: 'user', timestamp: nowTime() },
    ])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: makeMessageId('p'), text: td(pickPeerReply()), sender: 'peer', timestamp: nowTime() },
      ])
      setTyping(false)
    }, 1300)
  }

  return (
    <>
      <div ref={scrollRef} className="flex flex-1 flex-col gap-3 overflow-y-auto px-container-margin py-4 pb-40">
        {messages.map((msg, i) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            {msg.sender === 'peer' && (
              <div className="mt-1 mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/40 to-accent/10 text-sm font-bold text-primary shadow-sm">
                {peer.initials}
              </div>
            )}
            <div className={`max-w-[80%] ${msg.sender === 'user' ? 'order-1' : 'order-2'}`}>
              <div
                className={
                  msg.sender === 'user'
                    ? 'rounded-2xl rounded-br-sm bg-gradient-to-br from-[#D4A853] to-[#b8913a] px-4 py-3 text-[#0a1628] shadow-lg'
                    : 'rounded-2xl rounded-bl-sm border border-outline-variant/10 bg-surface-container-low/80 px-4 py-3 text-on-surface shadow-md backdrop-blur-sm'
                }
              >
                <p className="font-body-md text-body-md leading-relaxed">{msg.text}</p>
              </div>
              <span className={`mt-1 block text-[10px] font-label-caps text-on-surface-variant/50 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp === 'now' ? t('justNow') : msg.timestamp}
              </span>
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex items-center gap-2 px-1 animate-fade-in">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/40 to-accent/10 text-sm font-bold text-primary shadow-sm">
              {peer.initials}
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-outline-variant/10 bg-surface-container-low/60 px-4 py-2.5">
              <span className="h-2 w-2 animate-bounce rounded-full bg-accent/70" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-accent/70" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-accent/70" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 bg-surface/80 px-container-margin py-3 backdrop-blur-md">
        <form
          onSubmit={(e) => { e.preventDefault(); push() }}
          className="flex items-center gap-2 rounded-2xl border border-outline-variant/20 bg-surface-container-low/80 px-4 py-2 shadow-lg transition-all duration-300 focus-within:border-[#D4A853]/50 focus-within:ring-2 focus-within:ring-[#D4A853]/20"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${peer.name.split(' ')[0]}...`}
            className="flex-1 bg-transparent font-body-md text-body-md outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4A853] to-[#b8913a] text-[#0a1628] shadow-lg shadow-[#D4A853]/25 transition-all duration-300 hover:shadow-xl hover:shadow-[#D4A853]/40 active:scale-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
          </button>
        </form>
      </div>
    </>
  )
}
