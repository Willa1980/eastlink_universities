'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import LiveChatWindow from '@/components/LiveChatWindow'
import type { Conversation } from '@/lib/chatStore'

function initials(text: string): string {
  return (
    text
      .split(' ')
      .filter((w) => w.length > 2)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'UN'
  )
}

export default function MessageThread({ id }: { id: string }) {
  const t = useTranslations('MessageDetail')
  const { data: session } = useSession()
  const user = session?.user
  const [conv, setConv] = useState<Conversation | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`/api/chat/conversations/${id}`, { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) {
          if (active) setNotFound(true)
          return null
        }
        return r.json()
      })
      .then((data) => {
        if (active && data) setConv(data.conversation)
      })
      .catch(() => {
        if (active) setNotFound(true)
      })
    return () => {
      active = false
    }
  }, [id])

  const title = conv?.universityName || conv?.subject || t('chat')

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-surface/80 backdrop-blur-md border-b border-outline-variant/20 px-container-margin py-3 flex items-center gap-3">
        <Link href="/messages" className="flex items-center justify-center w-10 h-10 -ml-2 rounded-xl hover:bg-[#D4A853]/10 transition-all duration-300">
          <span className="material-symbols-outlined text-[#D4A853]">arrow_back</span>
        </Link>
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg"
             style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
          <span className="font-headline-sm text-headline-sm text-[#D4A853]">{initials(title)}</span>
        </div>
        <div className="min-w-0">
          <h3 className="font-headline-sm text-headline-sm text-primary truncate">{title}</h3>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
            <span className="text-label-caps text-label-caps text-[#22c55e]">{t('online')}</span>
          </div>
        </div>
      </div>

      {notFound ? (
        <div className="flex flex-col items-center gap-3 px-container-margin py-16 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">forum</span>
          <p className="text-sm text-on-surface-variant">{t('notFound')}</p>
          <Link href="/messages" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary">
            {t('chat')}
          </Link>
        </div>
      ) : conv ? (
        <LiveChatWindow
          conversationId={conv.id}
          studentId={user?.id || ''}
          studentName={user?.name || 'Student'}
          staffInitials={initials(title)}
          staffName={conv.subject}
        />
      ) : (
        <div className="px-container-margin py-16 text-center text-sm text-on-surface-variant/60">…</div>
      )}
    </Layout>
  )
}
