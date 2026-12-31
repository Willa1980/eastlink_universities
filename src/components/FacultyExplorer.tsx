'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import type { University } from '@/data/universities'
import { getFaculties } from '@/lib/directory'

interface FacultyExplorerProps {
  university: University
}

export default function FacultyExplorer({ university }: FacultyExplorerProps) {
  const t = useTranslations('Directory')
  const faculties = getFaculties(university)
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  if (faculties.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-on-surface-variant">{t('facultiesHint', { name: university.name })}</p>
      <div className="flex flex-col gap-2">
        {faculties.map((faculty, i) => {
          const open = openIndex === i
          return (
            <div
              key={faculty.name}
              className="overflow-hidden rounded-xl bg-surface-container-low ring-1 ring-outline-variant/20"
            >
              <button
                onClick={() => setOpenIndex(open ? null : i)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-variant/60"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <span className="material-symbols-outlined text-[18px]">account_balance</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-on-surface">{faculty.name}</span>
                    <span className="block text-xs text-on-surface-variant">
                      {t('departmentsCount', { count: faculty.departments.length })}
                    </span>
                  </span>
                </span>
                <span
                  className={`material-symbols-outlined shrink-0 text-[20px] text-on-surface-variant transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                >
                  expand_more
                </span>
              </button>
              {open && (
                <div className="border-t border-outline-variant/20 px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {faculty.departments.map((dept) => (
                      <Link
                        key={dept}
                        href={`/discover?q=${encodeURIComponent(dept)}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                      >
                        <span className="material-symbols-outlined text-[13px]">school</span>
                        {dept}
                      </Link>
                    ))}
                  </div>
                  <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-on-surface-variant">
                    <span className="material-symbols-outlined text-[13px]">search</span>
                    {t('departmentSearchHint')}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
