import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Layout from '@/components/Layout'
import { getNewsById, news, newsCategories } from '@/data/news'
import { getTranslations } from 'next-intl/server'

function readTime(content: string[]) {
  const words = content.join(' ').split(/\s+/).length
  return Math.max(3, Math.round(words / 200))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string; locale: string }> }): Promise<Metadata> {
  const { id, locale } = await params
  const t = await getTranslations({ locale, namespace: 'NewsDetail' })
  const article = getNewsById(id)
  if (!article) return { title: t('notFound') }
  return {
    title: `${article.title} | East African Universities News`,
    description: article.excerpt,
  }
}

export function generateStaticParams() {
  return news.map((a) => ({ id: a.id }))
}

export default async function NewsDetail({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id, locale } = await params
  const t = await getTranslations({ locale, namespace: 'NewsDetail' })
  const article = getNewsById(id)
  if (!article) notFound()

  const meta = newsCategories[article.category]
  const related = news.filter((a) => a.category === article.category && a.id !== article.id).slice(0, 3)

  return (
    <Layout>
      <div className="relative h-72 w-full overflow-hidden md:h-96">
        <Image src={article.image} alt={article.title} fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <Link
          href="/news"
          className="glass absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-on-surface transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="absolute bottom-5 left-4 right-4">
          <span
            className="mb-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-white backdrop-blur-sm"
            style={{ backgroundColor: `${meta.tone}CC` }}
          >
            <span className="material-symbols-outlined text-[14px]">{meta.icon}</span>
            {meta.label}
          </span>
          <h1 className="text-balance font-headline-md text-headline-md text-white drop-shadow-lg md:text-headline-lg md:font-headline-lg">
            {article.title}
          </h1>
        </div>
      </div>

      <section className="relative z-10 mx-4 -mt-10 rounded-2xl bg-surface-container-lowest p-6 shadow-xl ring-1 ring-outline-variant/20 animate-fade-in-up">
        <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant">{article.excerpt}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-outline-variant/20 pt-4">
          <span className="flex items-center gap-1.5 font-mono text-label-caps text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]" style={{ color: meta.tone }}>person</span>
            {article.author}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-label-caps text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]" style={{ color: meta.tone }}>calendar_today</span>
            {article.date}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-label-caps text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]" style={{ color: meta.tone }}>schedule</span>
            {t('minRead', { count: readTime(article.content) })}
          </span>
          <span className="ml-auto flex items-center gap-1.5 font-mono text-label-caps text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]" style={{ color: meta.tone }}>campaign</span>
            {article.source}
          </span>
        </div>
      </section>

      <section className="px-4 pt-8">
        <div className="mx-auto max-w-2xl">
          {article.content.map((paragraph, i) => (
            <p
              key={i}
              className={`mb-5 font-body-md text-body-md leading-relaxed text-on-surface-variant ${
                i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-headline-lg first-letter:text-5xl first-letter:font-bold first-letter:leading-none' : ''
              }`}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="px-4 pb-8 pt-4">
        <div className="gradient-hero mx-auto max-w-2xl rounded-2xl p-6 text-center text-white shadow-xl animate-fade-in-up delay-100">
          <span className="inline-flex items-center gap-1.5 font-label-caps text-label-caps uppercase tracking-wider text-accent">
            <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
            {t('nextStepBadge')}
          </span>
          <h3 className="mt-2 font-headline-sm text-headline-sm text-balance">{t('ctaTitle')}</h3>
          <p className="mx-auto mt-1 max-w-md font-body-md text-body-md text-white/70">{t('ctaBody')}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/checker"
              className="inline-block rounded-xl bg-accent px-7 py-3 font-label-caps text-label-caps font-bold uppercase tracking-wider text-primary shadow-lg transition-all duration-300 hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
            >
              {t('checkRequirements')}
            </Link>
            <Link
              href="/discover"
              className="inline-block rounded-xl border border-white/30 bg-white/10 px-7 py-3 font-label-caps text-label-caps font-bold uppercase tracking-wider text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/20 active:scale-[0.98]"
            >
              {t('browseUniversities')}
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="px-4 pb-24">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-headline-sm text-headline-sm text-primary">{t('moreIn', { label: meta.label })}</h3>
            <Link href="/news" className="flex items-center gap-1 font-label-caps text-label-caps font-semibold uppercase tracking-wider transition-colors hover:text-primary" style={{ color: meta.tone }}>
              {t('viewAll')}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((r, i) => (
              <Link
                key={r.id}
                href={`/news/${r.id}`}
                className="card-hover animate-fade-in-up group overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface/60 backdrop-blur-sm"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="relative h-36">
                  <Image src={r.image} alt={r.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <p className="mb-1 font-mono text-label-caps uppercase tracking-wider" style={{ color: meta.tone }}>
                    {r.date} · {t('min', { count: readTime(r.content) })}
                  </p>
                  <h4 className="font-headline-sm text-[17px] leading-snug text-primary line-clamp-2">{r.title}</h4>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </Layout>
  )
}