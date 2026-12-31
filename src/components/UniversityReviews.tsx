'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { Review } from '@/data/reviews'
import type { SubmittedReview } from '@/lib/reviewStore'
import { useDataTr } from './DataI18nProvider'

interface UniversityReviewsProps {
  universityId: string
  universityName: string
  staticReviews: Review[]
}

function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const t = useTranslations('Ui.reviews')
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={t('starsAria', { n })}
          className={`text-2xl transition-transform active:scale-90 ${n <= value ? 'text-accent' : 'text-on-surface-variant/30'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${n <= value ? 1 : 0}` }}>
            star
          </span>
        </button>
      ))}
    </div>
  )
}

export default function UniversityReviews({ universityId, universityName, staticReviews }: UniversityReviewsProps) {
  const t = useTranslations('Ui.reviews')
  const td = useDataTr()
  const [userReviews, setUserReviews] = useState<SubmittedReview[]>([])
  const [showForm, setShowForm] = useState(false)
  const [author, setAuthor] = useState('')
  const [role, setRole] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`/api/reviews?universityId=${encodeURIComponent(universityId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.reviews)) setUserReviews(data.reviews)
      })
      .catch(() => {})
  }, [universityId])

  const submit = async () => {
    setMessage('')
    setBusy(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universityId, author, role, rating, text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || t('error'))
      setAuthor('')
      setRole('')
      setText('')
      setRating(5)
      setShowForm(false)
      setMessage(t('thanks'))
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t('error'))
    } finally {
      setBusy(false)
    }
  }

  const all = [
    ...staticReviews.map((r) => ({ id: r.id, author: r.author, role: td(r.role), rating: r.rating, text: td(r.text), date: r.date })),
    ...userReviews.map((r) => ({ id: r.id, author: r.author, role: r.role, rating: r.rating, text: r.text, date: r.date })),
  ]

  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-lg font-bold text-primary">{t('title')}</h2>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary/20 active:scale-95"
        >
          {showForm ? t('close') : t('write')}
        </button>
      </div>

      {showForm && (
        <div className="mb-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 animate-fade-in">
          <h3 className="text-sm font-bold text-on-surface">{t('review', { name: universityName })}</h3>
          <div className="mt-3 flex flex-col gap-3">
            <div>
              <span className="text-xs font-semibold text-on-surface-variant">{t('yourRating')}</span>
              <div className="mt-1"><StarInput value={rating} onChange={setRating} /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={t('namePlaceholder')}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={t('rolePlaceholder')}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder={t('textPlaceholder')}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <button
              onClick={submit}
              disabled={busy || !author || !text}
              className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary transition-all hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t('submitting') : t('submit')}
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className="mb-4 rounded-xl bg-secondary-container/40 px-4 py-2.5 text-sm font-medium text-on-secondary-fixed">{message}</p>
      )}

      {all.length > 0 ? (
        <div className="space-y-2">
          {all.map((r) => (
            <div key={r.id} className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-sm font-bold text-on-primary">
                    {r.author.split(' ').slice(0, 2).map((w) => w[0]).join('')}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-on-surface">{r.author}</div>
                    <div className="text-xs text-on-surface-variant">{r.role} · {r.date}</div>
                  </div>
                </div>
                <span className="flex items-center gap-0.5 rounded-lg bg-accent/10 px-2 py-1 text-xs font-bold text-accent">
                  <span className="material-symbols-outlined text-[14px]">star</span>
                  {r.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-on-surface-variant">{r.text}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant ring-1 ring-outline-variant/20">
          {t('empty', { name: universityName })}
        </p>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-on-surface-variant">
        <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
        {t('moderated')}
      </p>
    </div>
  )
}
