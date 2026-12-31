'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { aiQuickPrompts, aiRules, aiWelcome, makeMessageId, nowTime, pickAiFallback } from '@/data/chat'
import type { AiMessage } from '@/data/chat'
import { useDataTr } from './DataI18nProvider'

export default function AiChat() {
  const t = useTranslations('Ui.ai')
  const td = useDataTr()
  const [messages, setMessages] = useState<AiMessage[]>(() => [{ ...aiWelcome, text: td(aiWelcome.text) }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const answer = (text: string): string => {
    const hit = aiRules.find((r) => r.match.test(text))
    if (hit) return td(hit.reply)
    return td(pickAiFallback())
  }

  const push = (text: string) => {
    const cleaned = text.trim()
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
        { id: makeMessageId('a'), text: answer(cleaned), sender: 'assistant', timestamp: nowTime() },
      ])
      setTyping(false)
    }, 1100)
  }

  return (
    <>
      <div ref={scrollRef} className="flex flex-1 flex-col gap-3 overflow-y-auto px-container-margin py-4 pb-56">
        {messages.map((msg, i) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            {msg.sender === 'assistant' && (
              <div className="mt-1 mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-a to-brand-b text-white shadow-sm">
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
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
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-a to-brand-b text-white shadow-sm">
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-outline-variant/10 bg-surface-container-low/60 px-4 py-2.5">
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 z-30 border-t border-outline-variant/20 bg-surface/85 backdrop-blur-md">
        <div className="px-container-margin pt-3">
          <div className="flex gap-2 overflow-x-auto hide-scrollbar">
            {aiQuickPrompts.map((p) => (
              <button
                key={p.label}
                onClick={() => push(p.prompt)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-outline-variant/30 bg-surface/90 px-3.5 py-2 text-xs font-medium text-on-surface-variant shadow-sm transition-all duration-300 hover:border-primary/40 hover:text-primary active:scale-95"
              >
                <span className="material-symbols-outlined text-[14px] text-accent">bolt</span>
                {td(p.label)}
              </button>
            ))}
          </div>
        </div>
        <div className="px-container-margin py-3">
          <div className="flex items-center gap-2 rounded-2xl border border-outline-variant/20 bg-surface-container-low/80 px-4 py-2 shadow-lg transition-all duration-300 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('placeholder')}
              className="flex-1 bg-transparent font-body-md text-body-md outline-none"
            />
            <button
              type="submit"
              onClick={() => push(input)}
              disabled={!input.trim() || typing}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-a to-brand-b text-white shadow-lg transition-all duration-300 hover:shadow-xl active:scale-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
