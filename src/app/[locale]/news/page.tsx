'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import Layout from '@/components/Layout'
import { news, newsCategories } from '@/data/news'
import type { NewsCategory } from '@/data/news'

const featured = news.find((a) => a.featured) ?? news[0]

const categories: { label: string; category: NewsCategory | 'All' }[] = [
  { label: 'All', category: 'All' },
  { label: newsCategories.Education.label, category: 'Education' },
  { label: newsCategories.Scholarships.label, category: 'Scholarships' },
  { label: newsCategories.Immigration.label, category: 'Immigration' },
  { label: newsCategories.University.label, category: 'University' },
]

function readTime(article: { content: string[] }) {
  const words = article.content.join(' ').split(/\s+/).length
  return Math.max(3, Math.round(words / 200))
}

export default function NewsPage() {
  const [activeCat, setActiveCat] = useState<NewsCategory | 'All'>('All')
  const filtered = activeCat === 'All' ? news : news.filter((a) => a.category === activeCat)
  const activeMeta = activeCat === 'All' ? null : newsCategories[activeCat]

  return (
    <Layout activeNav="explore">
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-accent backdrop-blur-sm">
          <span className="material-symbols-outlined text-[14px]">newspaper</span>
          News Center
        </span>
        <h1 className="mt-3 font-headline-lg text-headline-lg text-white text-balance">Latest news for the region&apos;s students</h1>
        <p className="mx-auto mt-2 max-w-xl font-body-md text-body-md text-white/80">
          Education news, scholarship announcements, immigration updates and university notices — all in one place.
        </p>
        <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 font-mono text-label-caps text-white/60">
          <span>{news.length} stories</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span>{newsCategories.Scholarships.label.split(' ')[0]} open</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span>Updated daily</span>
        </div>
      </section>

      {featured && (
        <section className="px-container-margin -mt-4 mb-6 animate-scale-in delay-100">
          <div className="relative overflow-hidden rounded-2xl shadow-2xl">
            <div className="relative h-64 md:h-80">
              <Image src={featured.image} alt={featured.title} fill sizes="100vw" className="object-cover" priority />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,22,40,0.9) 0%, rgba(10,22,40,0.25) 55%, transparent 100%)' }} />
            </div>
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-[#D4A853] px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-[#0a1628]">
                <span className="material-symbols-outlined text-[14px]">bolt</span>
                Latest story
              </span>
              <span
                className="hidden items-center gap-1 rounded-full px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-white backdrop-blur-sm sm:inline-flex"
                style={{ backgroundColor: `${newsCategories[featured.category].tone}33`, border: `1px solid ${newsCategories[featured.category].tone}66` }}
              >
                <span className="material-symbols-outlined text-[14px]">{newsCategories[featured.category].icon}</span>
                {newsCategories[featured.category].label}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <p className="mb-2 font-mono text-label-caps uppercase tracking-wider text-accent">
                {featured.date} · {readTime(featured)} min read
              </p>
              <h2 className="font-headline-sm text-headline-sm text-white text-balance md:text-headline-md md:font-headline-md">{featured.title}</h2>
              <p className="mt-2 line-clamp-2 font-body-md text-body-md text-white/80">{featured.excerpt}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={`/news/${featured.id}`}
                  className="inline-block rounded-xl bg-[#D4A853] px-6 py-2.5 font-label-caps text-label-caps uppercase tracking-wider text-[#0a1628] transition-all duration-300 hover:shadow-lg hover:shadow-[#D4A853]/30"
                >
                  Read story
                </Link>
                <span className="flex items-center gap-1.5 font-mono text-label-caps text-white/70">
                  <span className="material-symbols-outlined text-[15px]">person</span>
                  {featured.author}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="mb-6 flex gap-2 overflow-x-auto px-container-margin hide-scrollbar animate-fade-in-up delay-100">
        {categories.map((cat) => {
          const isActive = cat.category === activeCat
          const tone = cat.category === 'All' ? '#D4A853' : newsCategories[cat.category as NewsCategory].tone
          const icon = cat.category === 'All' ? 'apps' : newsCategories[cat.category as NewsCategory].icon
          return (
            <button
              key={cat.category}
              onClick={() => setActiveCat(cat.category)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 font-body-md whitespace-nowrap transition-all duration-300 active:scale-95"
              style={
                isActive
                  ? { backgroundColor: tone, color: '#0a1628', boxShadow: `0 8px 20px ${tone}40` }
                  : { backgroundColor: 'rgba(255,255,255,0.5)', border: '1px solid rgba(195,198,209,0.4)', color: '#43474f' }
              }
            >
              <span className="material-symbols-outlined text-[16px]">{icon}</span>
              {cat.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 px-container-margin pb-8 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article, i) => {
          const meta = newsCategories[article.category]
          return (
            <article
              key={article.id}
              className="card-hover animate-fade-in-up overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface/60 backdrop-blur-sm"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="relative h-44">
                <Image src={article.image} alt={article.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${meta.tone}40 0%, transparent 55%)` }} />
                <span
                  className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label-caps text-label-caps uppercase tracking-wider text-white backdrop-blur-sm"
                  style={{ backgroundColor: `${meta.tone}CC` }}
                >
                  <span className="material-symbols-outlined text-[13px]">{meta.icon}</span>
                  {meta.short}
                </span>
              </div>
              <div className="p-5">
                <p className="mb-1 font-mono text-label-caps uppercase tracking-wider" style={{ color: meta.tone }}>
                  {article.date} · {readTime(article)} min
                </p>
                <h3 className="mb-2 font-headline-sm text-headline-sm text-primary">{article.title}</h3>
                <p className="mb-4 line-clamp-3 font-body-md text-body-md text-on-surface-variant">{article.excerpt}</p>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-caps text-on-surface-variant/70">{article.source}</span>
                  <Link
                    href={`/news/${article.id}`}
                    className="inline-flex items-center gap-1 font-label-caps text-label-caps font-semibold uppercase tracking-wider transition-colors hover:gap-2"
                    style={{ color: meta.tone }}
                  >
                    Read
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {activeMeta && filtered.length > 0 && (
        <section className="px-container-margin pb-24">
          <div className="gradient-warm rounded-2xl border border-outline-variant/20 p-6">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: activeMeta.tone }}
              >
                <span className="material-symbols-outlined">{activeMeta.icon}</span>
              </span>
              <div>
                <h3 className="font-headline-sm text-headline-sm text-primary">{activeMeta.label}</h3>
                <p className="font-mono text-label-caps text-on-surface-variant">
                  {filtered.length} {filtered.length === 1 ? 'story' : 'stories'}
                </p>
              </div>
            </div>
            <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
              Never miss an update in this category. Save the latest announcements and get deadline reminders on your dashboard.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-6 py-2.5 font-label-caps text-label-caps uppercase tracking-wider text-on-primary transition-all duration-300 hover:shadow-lg active:scale-95"
            >
              Open my dashboard
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </section>
      )}
    </Layout>
  )
}
