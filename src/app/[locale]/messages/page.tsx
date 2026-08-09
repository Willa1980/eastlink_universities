'use client'

import { useState } from 'react'
import Link from 'next/link'
import Layout from '@/components/Layout'
import { conversations } from '@/data/messages'

const tabs = ['All', 'Unread', 'Admissions', 'Scholarships']

export default function MessagesPage() {
  const [activeTab, setActiveTab] = useState('All')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const filtered = conversations.filter((c) => {
    const tabOk = activeTab === 'All'
      ? true
      : activeTab === 'Unread'
        ? c.unread
        : c.category === activeTab
    if (!tabOk) return false
    if (!q) return true
    return (
      c.from.toLowerCase().includes(q) ||
      c.preview.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    )
  })

  return (
    <Layout activeNav="saved">
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <h1 className="font-headline-lg text-headline-lg text-white text-balance">Messages</h1>
        <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Stay in touch with your universities.</p>
      </section>

      <div className="px-container-margin -mt-4 mb-5 animate-fade-in-up delay-100">
        <div className="relative w-full max-w-xl mx-auto">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-[#D4A853]">search</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-11 pr-4 py-3.5 bg-surface/80 backdrop-blur-sm border border-outline-variant/50 rounded-xl font-body-md shadow-lg focus:border-[#D4A853]/50 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all duration-300"
          />
        </div>
      </div>

      <div className="flex gap-2 px-container-margin overflow-x-auto hide-scrollbar mb-6 animate-fade-in-up delay-100">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-full font-body-md whitespace-nowrap transition-all duration-300 ${
              tab === activeTab
                ? 'bg-[#D4A853] text-[#0a1628] shadow-lg shadow-[#D4A853]/25'
                : 'bg-surface/50 border border-outline-variant/30 text-on-surface-variant hover:border-[#D4A853]/30'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="px-container-margin pb-8 flex flex-col gap-3">
          {filtered.map((c, i) => (
            <Link key={c.id} href={`/messages/${c.id}`}>
              <div className="card-hover bg-surface/60 backdrop-blur-sm rounded-2xl border border-outline-variant/20 p-4 flex items-start gap-4 relative animate-fade-in-up"
                   style={{ animationDelay: `${150 + i * 100}ms` }}>
                {c.unread && <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-[#D4A853] shadow-lg shadow-[#D4A853]/40" />}
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-lg"
                     style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                  <span className="font-headline-sm text-headline-sm text-[#D4A853]">{c.fromInitials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <h3 className={`font-headline-sm text-headline-sm truncate ${c.unread ? 'text-primary font-bold' : 'text-primary'}`}>{c.from}</h3>
                    <span className="text-label-caps text-label-caps text-on-surface-variant/60 shrink-0 ml-2">{c.timestamp}</span>
                  </div>
                  <span className="bg-[#D4A853]/10 text-[#D4A853] px-2.5 py-0.5 rounded-full text-[10px] font-label-caps inline-block mb-1.5">{c.category}</span>
                  <p className={`text-body-md truncate ${c.unread ? 'text-on-surface font-medium' : 'text-on-surface-variant/70'}`}>{c.preview}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="px-container-margin pb-8 text-center">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">forum</span>
            <p className="text-base font-medium text-on-surface-variant">No conversations match your search</p>
            <button
              onClick={() => { setActiveTab('All'); setQuery('') }}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
            >
              Clear search
            </button>
          </div>
        </div>
      )}
    </Layout>
  )
}
