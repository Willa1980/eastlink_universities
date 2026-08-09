'use client'

import { Link } from '@/i18n/navigation'
import type { Message } from '@/data/messages'

interface MessageCardProps {
  message: Message
}

export default function MessageCard({ message }: MessageCardProps) {
  return (
    <Link
      href={`/messages/${message.id}`}
      className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm transition-colors hover:bg-surface-container-low"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">
        {message.fromInitials}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-on-surface">
            {message.unread && <span className="h-2 w-2 rounded-full bg-blue-500" />}
            {message.from}
          </span>
          <span className="shrink-0 text-xs text-on-surface-variant">{message.timestamp}</span>
        </div>
        <p className="truncate text-sm text-on-surface-variant">{message.preview}</p>
        <span className="mt-1 self-start rounded-full bg-surface-variant px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
          {message.category}
        </span>
      </div>
    </Link>
  )
}
