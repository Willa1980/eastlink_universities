'use client'

import type { ChatMessage } from '@/data/messages'

interface ChatBubbleProps {
  message: ChatMessage
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.sender === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[80%] flex-col gap-1 rounded-2xl px-4 py-2.5 ${
        isUser
          ? 'rounded-br-md bg-primary text-on-primary'
          : 'rounded-bl-md bg-surface-variant text-on-surface'
      }`}>
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>

        {message.attachment && (
          <a
            href={message.attachment.url}
            download
            className={`mt-1 inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-2 ${
              isUser ? 'text-on-primary/80' : 'text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">download</span>
            {message.attachment.name}
          </a>
        )}

        <span className={`text-[11px] ${isUser ? 'text-on-primary/60 text-right' : 'text-on-surface-variant'}`}>
          {message.timestamp}
        </span>
      </div>
    </div>
  )
}
