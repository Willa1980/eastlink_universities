'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { CampusSite } from '@/data/universities'
import { useDataTr } from './DataI18nProvider'

/**
 * Wraps external university image URLs through the image proxy so they
 * render reliably even when the source site has self-signed/invalid SSL
 * certificates. Same-origin and data URIs pass through unchanged.
 */
function imageSrc(src?: string): string | undefined {
  if (!src) return undefined
  if (src.startsWith('data:') || src.startsWith('/') || src.startsWith('blob:')) {
    return src
  }
  try {
    const u = new URL(src)
    if (u.protocol === 'https:') {
      return `/api/image-proxy?url=${encodeURIComponent(src)}`
    }
    return src
  } catch {
    return src
  }
}

interface CampusGalleryProps {
  campus: CampusSite[]
  fallbackImage?: string
  universityName: string
}

export default function CampusGallery({ campus, fallbackImage, universityName }: CampusGalleryProps) {
  const t = useTranslations('Ui.aria')
  const td = useDataTr()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const items = campus.map((c, i) => ({
    name: td(c.name),
    detail: td(c.detail),
    image: c.image ?? fallbackImage,
    index: i,
  }))

  const close = useCallback(() => setActiveIndex(null), [])

  const navigate = useCallback((dir: 1 | -1) => {
    setActiveIndex((prev) => {
      if (prev === null) return prev
      return (prev + dir + items.length) % items.length
    })
  }, [items.length])

  useEffect(() => {
    if (activeIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') navigate(1)
      if (e.key === 'ArrowLeft') navigate(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [activeIndex, close, navigate])

  const active = activeIndex !== null ? items[activeIndex] : null

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.index}
            onClick={() => setActiveIndex(item.index)}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-variant ring-1 ring-outline-variant/30 transition-all duration-300 hover:shadow-xl hover:ring-primary/40 active:scale-[0.98]"
            aria-label={t('galleryView', { name: item.name })}
          >
            {item.image ? (
              <img
                src={imageSrc(item.image) ?? ''}
                alt={`${item.name} at ${td(universityName)}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                style={{ pointerEvents: 'none' }}
                loading="lazy"
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-primary-container">account_balance</span>
              </span>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3 text-left">
              <p className="truncate text-sm font-bold text-white drop-shadow">{item.name}</p>
            </div>
            <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
              <span className="material-symbols-outlined text-[16px]">zoom_in</span>
            </span>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={active.name}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{active.name}</p>
              <p className="truncate text-xs text-white/50">{td(universityName)} · {activeIndex! + 1} / {items.length}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                aria-label={t('galleryPrevious')}
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button
                onClick={() => navigate(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                aria-label={t('galleryNext')}
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
              <button
                onClick={close}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                aria-label={t('galleryClose')}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
          </div>
          <div className="relative flex-1 overflow-hidden bg-surface-variant/50">
            {active.image ? (
              <img
                src={imageSrc(active.image ?? fallbackImage ?? '') ?? ''}
                alt={`${active.name} at ${td(universityName)}`}
                className="max-w-full max-h-[80vh] object-contain mx-auto"
                style={{ pointerEvents: 'none' }}
              />
            ) : (
              <span className="material-symbols-outlined text-6xl text-primary-container">account_balance</span>
            )}
          </div>
          <div className="px-6 py-4">
            <p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-white/70">{active.detail}</p>
          </div>
        </div>
      )}
    </div>
  )
}
