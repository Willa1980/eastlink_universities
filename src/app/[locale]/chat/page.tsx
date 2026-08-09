'use client'

import { useState } from 'react'
import Layout from '@/components/Layout'
import AiChat from '@/components/AiChat'
import PeerChat from '@/components/PeerChat'
import ChatWindow from '@/components/ChatWindow'
import { chatMessages, conversations } from '@/data/messages'
import { studentPeers } from '@/data/chat'
import type { StudentPeer } from '@/data/chat'

const modes = [
  { key: 'ai', label: 'AI Assistant', icon: 'auto_awesome', hint: 'Instant answers, 24/7' },
  { key: 'support', label: 'University Support', icon: 'support_agent', hint: 'Admissions & finance offices' },
  { key: 'students', label: 'Students', icon: 'group', hint: 'Connect with current students' },
] as const

type ModeKey = (typeof modes)[number]['key']

export default function ChatPage() {
  const [mode, setMode] = useState<ModeKey>('ai')
  const [supportId, setSupportId] = useState<string | null>(null)
  const [peerId, setPeerId] = useState<string | null>(null)

  const support = conversations.find((c) => c.id === supportId) ?? null
  const peer = studentPeers.find((p) => p.id === peerId) ?? null

  const switchMode = (key: ModeKey) => {
    setMode(key)
    setSupportId(null)
    setPeerId(null)
  }

  const openPeer = (p: StudentPeer) => setPeerId(p.id)

  return (
    <Layout activeNav="explore">
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-accent backdrop-blur-sm">
          <span className="material-symbols-outlined text-[14px]">forum</span>
          Live Chat
        </span>
        <h1 className="mt-3 font-headline-lg text-headline-lg text-white text-balance">Talk to real people (and a smart bot)</h1>
        <p className="mx-auto mt-2 max-w-xl font-body-md text-body-md text-white/80">
          Get instant answers from the AI assistant, ask a university admissions office, or chat with current students across East Africa.
        </p>
        <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 font-mono text-label-caps text-white/60">
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">bolt</span>24/7 AI</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">support_agent</span>{conversations.length} support teams</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">group</span>{studentPeers.filter((p) => p.online).length} students online</span>
        </div>
      </section>

      <nav className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/85 py-2 backdrop-blur-xl animate-fade-in-up delay-100">
        <div className="flex gap-1 overflow-x-auto px-3 hide-scrollbar">
          {modes.map((m) => (
            <button
              key={m.key}
              onClick={() => switchMode(m.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                mode === m.key
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>
      </nav>

      {mode === 'ai' && <AiChat />}

      {mode === 'support' && (
        support ? (
          <>
            <div className="sticky top-[100px] z-20 flex items-center gap-3 border-b border-outline-variant/20 bg-surface/80 px-container-margin py-3 backdrop-blur-md animate-fade-in">
              <button
                onClick={() => setSupportId(null)}
                className="-ml-2 flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 hover:bg-[#D4A853]/10"
              >
                <span className="material-symbols-outlined text-[#D4A853]">arrow_back</span>
              </button>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-lg"
                   style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                <span className="font-headline-sm text-headline-sm text-[#D4A853]">{support.fromInitials}</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-headline-sm text-primary">{support.from}</h3>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#22c55e] animate-pulse" />
                  <span className="text-label-caps text-label-caps text-[#22c55e]">Online</span>
                  <span className="mx-1 text-[10px] text-on-surface-variant/40">·</span>
                  <span className="text-label-caps text-label-caps text-on-surface-variant/60">Typical reply &lt; 5 min</span>
                </div>
              </div>
            </div>
            <ChatWindow
              initialMessages={chatMessages}
              conv={{ from: support.from, fromInitials: support.fromInitials }}
            />
          </>
        ) : (
          <div className="flex flex-col gap-3 px-container-margin pb-8 pt-4">
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-xs text-on-surface-variant">
              <span className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">info</span>
                Official university support desks. Messages go to real admissions and finance teams during office hours.
              </span>
            </div>
            {conversations.map((c, i) => (
              <button
                key={c.id}
                onClick={() => setSupportId(c.id)}
                className="card-hover flex items-start gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-left animate-fade-in-up backdrop-blur-sm"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg"
                     style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                  <span className="font-headline-sm text-headline-sm text-[#D4A853]">{c.fromInitials}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-headline-sm text-headline-sm text-primary">{c.from}</h3>
                    <span className="flex shrink-0 items-center gap-1 text-label-caps text-label-caps text-[#22c55e]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />Online
                    </span>
                  </div>
                  <span className="mb-1.5 inline-block rounded-full bg-[#D4A853]/10 px-2.5 py-0.5 text-[10px] font-label-caps text-[#D4A853]">{c.category}</span>
                  <p className="truncate font-body-md text-body-md text-on-surface-variant/70">{c.preview}</p>
                </div>
                <span className="material-symbols-outlined mt-3 shrink-0 text-[#D4A853]">chevron_right</span>
              </button>
            ))}
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4 text-center">
              <p className="text-xs text-on-surface-variant">
                Also check your <span className="font-semibold text-primary">Messages</span> inbox for saved conversation threads.
              </p>
            </div>
          </div>
        )
      )}

      {mode === 'students' && (
        peer ? (
          <>
            <div className="sticky top-[100px] z-20 flex items-center gap-3 border-b border-outline-variant/20 bg-surface/80 px-container-margin py-3 backdrop-blur-md animate-fade-in">
              <button
                onClick={() => setPeerId(null)}
                className="-ml-2 flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 hover:bg-[#D4A853]/10"
              >
                <span className="material-symbols-outlined text-[#D4A853]">arrow_back</span>
              </button>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/40 to-accent/10 text-sm font-bold text-primary shadow-lg">
                {peer.initials}
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-headline-sm text-headline-sm text-primary">{peer.name}</h3>
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${peer.online ? 'bg-[#22c55e] animate-pulse' : 'bg-on-surface-variant/40'}`} />
                  <span className={`text-label-caps text-label-caps ${peer.online ? 'text-[#22c55e]' : 'text-on-surface-variant/60'}`}>
                    {peer.online ? 'Online' : `Last seen ${peer.lastSeen}`}
                  </span>
                </div>
              </div>
            </div>
            <PeerChat peer={peer} />
          </>
        ) : (
          <div className="flex flex-col gap-3 px-container-margin pb-8 pt-4">
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-xs text-on-surface-variant">
              <span className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">info</span>
                Chat with current students who have volunteered to answer questions about their universities and cities.
              </span>
            </div>
            {studentPeers.map((p, i) => (
              <button
                key={p.id}
                onClick={() => openPeer(p)}
                className="card-hover flex items-center gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-left animate-fade-in-up backdrop-blur-sm"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="relative shrink-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-accent/40 to-accent/10 text-sm font-bold text-primary shadow-lg">
                    {p.initials}
                  </div>
                  <span className={`absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface ${p.online ? 'bg-[#22c55e]' : 'bg-on-surface-variant/50'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-headline-sm text-headline-sm text-primary">{p.name}</h3>
                    <span className={`shrink-0 text-label-caps text-label-caps ${p.online ? 'text-[#22c55e]' : 'text-on-surface-variant/60'}`}>
                      {p.online ? 'Online' : p.lastSeen}
                    </span>
                  </div>
                  <p className="truncate font-body-md text-body-md text-on-surface-variant">{p.university}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-label-caps text-primary">{p.program}</span>
                    <span className="rounded-full bg-surface-variant px-2 py-0.5 text-[10px] font-label-caps text-on-surface-variant">{p.year}</span>
                  </div>
                </div>
                <span className="material-symbols-outlined shrink-0 text-[#D4A853]">chevron_right</span>
              </button>
            ))}
          </div>
        )
      )}
    </Layout>
  )
}
