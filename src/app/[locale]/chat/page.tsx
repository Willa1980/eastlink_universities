'use client'

import { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Layout from '@/components/Layout'
import { useTranslations } from 'next-intl'
import AiChat from '@/components/AiChat'
import PeerChat from '@/components/PeerChat'
import LiveChatWindow from '@/components/LiveChatWindow'
import { studentPeers } from '@/data/chat'
import type { Conversation } from '@/lib/chatStore'

type ModeKey = 'ai' | 'support' | 'students'

interface UniContact {
  id: string
  slug: string
  name: string
  city: string
  country: string
  type: string
  logo?: string
  tuitionUSD: number
  rating: number
  programs: string[]
  fields: string[]
  contact?: { email?: string; phone?: string; website?: string; address?: string }
  registrationInfo: {
    deadlines: { label: string; date: string }[]
    feeSchedule?: { undergraduate: string; postgraduate: string }
    feeNote?: string
    motto?: string
  }
}

export default function ChatPage() {
  const t = useTranslations('Chat')
  const { data: session } = useSession()
  const user = session?.user

  const modes = [
    { key: 'ai' as const, label: t('modeAi'), icon: 'auto_awesome' },
    { key: 'support' as const, label: t('modeUniversities'), icon: 'school' },
    { key: 'students' as const, label: t('modeStudents'), icon: 'group' },
  ]
  const [mode, setMode] = useState<ModeKey>('ai')
  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [activeUni, setActiveUni] = useState<UniContact | null>(null)
  const [peerId, setPeerId] = useState<string | null>(null)
  const [myConvs, setMyConvs] = useState<Conversation[]>([])
  const [unis, setUnis] = useState<UniContact[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const peer = studentPeers.find((p) => p.id === peerId) ?? null

  // Fetch student's conversations
  const fetchConvs = useCallback(async () => {
    if (!user?.id) return
    try {
      const res = await fetch(`/api/chat/conversations?studentId=${user.id}`)
      if (res.ok) {
        const data = await res.json()
        setMyConvs(data.conversations || [])
      }
    } catch { /* ignore */ }
  }, [user])

  // Fetch university list
  const fetchUnis = useCallback(async (q = '') => {
    setLoading(true)
    try {
      const params = q ? `?q=${encodeURIComponent(q)}` : ''
      const res = await fetch(`/api/chat/universities${params}`)
      if (res.ok) {
        const data = await res.json()
        setUnis(data.universities || [])
      }
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  const switchMode = (key: ModeKey) => {
    setMode(key)
    setActiveConv(null)
    setActiveUni(null)
    setPeerId(null)
    setSearch('')
    if (key === 'support') {
      fetchConvs()
      fetchUnis()
    }
  }

  const startConversation = async (uni: UniContact) => {
    if (!user?.id) return
    try {
      const res = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name || 'Student',
          studentEmail: user.email || '',
          subject: `Admissions — ${uni.name}`,
          universityId: uni.id,
          universityName: uni.name,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setActiveConv(data.conversation)
        setActiveUni(uni)
      }
    } catch { /* ignore */ }
  }

  const openExisting = (conv: Conversation) => {
    setActiveConv(conv)
    const uni = unis.find((u) => u.id === conv.universityId)
    if (uni) setActiveUni(uni)
  }

  const handleSearch = (val: string) => {
    setSearch(val)
    fetchUnis(val)
  }

  // Filter universities by search
  const filteredUnis = unis.filter((u) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      u.name.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q) ||
      u.country.toLowerCase().includes(q) ||
      u.fields.some((f) => f.toLowerCase().includes(q))
    )
  })

  return (
    <Layout>
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-accent backdrop-blur-sm">
          <span className="material-symbols-outlined text-[14px]">forum</span>
          {t('badge')}
        </span>
        <h1 className="mt-3 font-headline-lg text-headline-lg text-white text-balance">{t('title')}</h1>
        <p className="mx-auto mt-2 max-w-xl font-body-md text-body-md text-white/80">
          {t('supportSubtitle')}
        </p>
      </section>

      <nav className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/85 py-2 backdrop-blur-xl animate-fade-in-up delay-100">
        <div className="flex gap-1 overflow-x-auto px-3 hide-scrollbar">
          {modes.map((m) => (
            <button
              key={m.key}
              onClick={() => switchMode(m.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                mode === m.key ? 'bg-primary text-on-primary shadow-md' : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>
      </nav>

      {mode === 'ai' && <AiChat />}

      {mode === 'support' && (activeConv ? (
        <>
          <div className="sticky top-[100px] z-20 flex items-center gap-3 border-b border-outline-variant/20 bg-surface/80 px-container-margin py-3 backdrop-blur-md animate-fade-in">
            <button onClick={() => { setActiveConv(null); setActiveUni(null) }}
              className="-ml-2 flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 hover:bg-[#D4A853]/10">
              <span className="material-symbols-outlined text-[#D4A853]">arrow_back</span>
            </button>
            {activeUni?.logo ? (
              <img src={activeUni.logo} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover shadow-lg" />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-lg"
                style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                <span className="font-headline-sm text-headline-sm text-[#D4A853]">
                  {activeUni?.name?.slice(0, 2).toUpperCase() || 'UN'}
                </span>
              </div>
            )}
            <div className="min-w-0">
              <h3 className="font-headline-sm text-headline-sm text-primary truncate">{activeConv.subject}</h3>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant">schedule</span>
                <span className="text-label-caps text-on-surface-variant">{t('typicalReply')}</span>
              </div>
            </div>
          </div>
          <LiveChatWindow
            conversationId={activeConv.id}
            studentId={user?.id || ''}
            studentName={user?.name || 'Student'}
            staffInitials={activeUni?.name?.slice(0, 2).toUpperCase() || 'UN'}
            staffName={activeConv.subject}
            university={activeUni ? {
              name: activeUni.name,
              city: activeUni.city,
              country: activeUni.country,
              logo: activeUni.logo,
              contact: activeUni.contact,
              registrationInfo: activeUni.registrationInfo,
            } : undefined}
          />
        </>
      ) : (
        <div className="flex flex-col gap-3 px-container-margin pb-8 pt-4">
          {/* Search */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 text-[18px]">search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={t('searchUniversities')}
              className="w-full rounded-xl border border-outline-variant/30 bg-surface/60 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Existing conversations */}
          {myConvs.length > 0 && (
            <>
              <h3 className="text-label-caps text-on-surface-variant mt-2">{t('yourConversations')}</h3>
              {myConvs.map((conv, i) => (
                <button key={conv.id} onClick={() => openExisting(conv)}
                  className="card-hover flex items-start gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-left animate-fade-in-up backdrop-blur-sm"
                  style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg overflow-hidden"
                    style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                    {(() => {
                      const uni = unis.find((u) => u.id === conv.universityId)
                      return uni?.logo
                        ? <img src={uni.logo} alt="" className="h-full w-full object-cover" />
                        : <span className="font-headline-sm text-headline-sm text-[#D4A853]">
                            {conv.universityName?.slice(0, 2).toUpperCase() || 'UN'}
                          </span>
                    })()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-headline-sm text-headline-sm text-primary">{conv.universityName || conv.subject}</h3>
                      <span className="shrink-0 rounded-full bg-[#D4A853]/10 px-2.5 py-0.5 text-[10px] font-label-caps text-[#D4A853]">
                        {conv.status === 'open' ? t('statusOpen') : t('statusClosed')}
                      </span>
                    </div>
                    <p className="truncate text-xs text-on-surface-variant/70">{conv.lastMessagePreview || t('noMessagesYet')}</p>
                  </div>
                  <span className="material-symbols-outlined mt-3 shrink-0 text-[#D4A853]">chevron_right</span>
                </button>
              ))}
            </>
          )}

          {/* University list */}
          <h3 className="text-label-caps text-on-surface-variant mt-2">
            {search ? t('resultsFor', { q: search }) : t('allUniversities')}
          </h3>
          {loading && <p className="text-xs text-on-surface-variant/50 py-4 text-center">{t('loading')}</p>}
          {!loading && filteredUnis.length === 0 && (
            <p className="text-xs text-on-surface-variant/50 py-4 text-center">{t('noUniversities')}</p>
          )}
          {filteredUnis.map((uni, i) => {
            const existing = myConvs.find((c) => c.universityId === uni.id && c.status === 'open')
            return (
              <button key={uni.id}
                onClick={() => existing ? openExisting(existing) : startConversation(uni)}
                className="card-hover flex items-start gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-left animate-fade-in-up backdrop-blur-sm"
                style={{ animationDelay: `${Math.min(i * 60, 400)}ms` }}>
                {uni.logo ? (
                  <img src={uni.logo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover shadow-lg" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg"
                    style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                    <span className="font-headline-sm text-headline-sm text-[#D4A853]">{uni.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-headline-sm text-headline-sm text-primary">{uni.name}</h3>
                    {existing && (
                      <span className="shrink-0 rounded-full bg-[#22c55e]/10 px-2 py-0.5 text-[10px] font-bold text-[#22c55e]">{t('messaging')}</span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    {uni.city}, {uni.country} &middot; {uni.type} &middot; ~${uni.tuitionUSD.toLocaleString()}/yr
                  </p>
                  {uni.fields.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {uni.fields.slice(0, 3).map((f) => (
                        <span key={f} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-label-caps text-primary">{f}</span>
                      ))}
                    </div>
                  )}
                  {uni.registrationInfo.feeSchedule && (
                    <p className="mt-1.5 text-[10px] text-on-surface-variant/60">
                      Undergrad: {uni.registrationInfo.feeSchedule.undergraduate}
                    </p>
                  )}
                </div>
                <span className="material-symbols-outlined mt-3 shrink-0 text-[#D4A853]">
                  {existing ? 'chat' : 'add_comment'}
                </span>
              </button>
            )
          })}
        </div>
      ))}

      {mode === 'students' && (peer ? (
        <>
          <div className="sticky top-[100px] z-20 flex items-center gap-3 border-b border-outline-variant/20 bg-surface/80 px-container-margin py-3 backdrop-blur-md animate-fade-in">
            <button onClick={() => setPeerId(null)}
              className="-ml-2 flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 hover:bg-[#D4A853]/10">
              <span className="material-symbols-outlined text-[#D4A853]">arrow_back</span>
            </button>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/40 to-accent/10 text-sm font-bold text-primary shadow-lg">
              {peer.initials}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-headline-sm text-headline-sm text-primary">{peer.name}</h3>
              <div className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${peer.online ? 'bg-[#22c55e] animate-pulse' : 'bg-on-surface-variant/40'}`} />
                <span className={`text-label-caps ${peer.online ? 'text-[#22c55e]' : 'text-on-surface-variant/60'}`}>
                  {peer.online ? t('online') : t('lastSeen', { time: peer.lastSeen })}
                </span>
              </div>
            </div>
          </div>
          <PeerChat peer={peer} />
        </>
      ) : (
        <div className="flex flex-col gap-3 px-container-margin pb-8 pt-4">
          {studentPeers.map((p, i) => (
            <button key={p.id} onClick={() => setPeerId(p.id)}
              className="card-hover flex items-center gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-left animate-fade-in-up backdrop-blur-sm"
              style={{ animationDelay: `${i * 80}ms` }}>
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-accent/40 to-accent/10 text-sm font-bold text-primary shadow-lg">
                  {p.initials}
                </div>
                <span className={`absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface ${p.online ? 'bg-[#22c55e]' : 'bg-on-surface-variant/50'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-headline-sm text-headline-sm text-primary">{p.name}</h3>
                  <span className={`shrink-0 text-label-caps ${p.online ? 'text-[#22c55e]' : 'text-on-surface-variant/60'}`}>
                    {p.online ? t('online') : p.lastSeen}
                  </span>
                </div>
                <p className="truncate font-body-md text-body-md text-on-surface-variant">{p.university}</p>
              </div>
              <span className="material-symbols-outlined shrink-0 text-[#D4A853]">chevron_right</span>
            </button>
          ))}
        </div>
      ))}
    </Layout>
  )
}
