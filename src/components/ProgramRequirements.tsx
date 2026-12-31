'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import type { Program, University } from '@/data/universities'
import { mapProgramToField, getRequirementSet } from '@/data/admissionRequirements'
import { useDataTr } from './DataI18nProvider'

interface ProgramRequirementsProps {
  university: Pick<University, 'id' | 'name' | 'location' | 'fields'>
  programs: Program[]
}

function RequirementList({ title, icon, items }: { title: string; icon: string; items: string[] }) {
  if (!items.length) return null
  return (
    <div className="rounded-xl bg-surface-variant/50 p-3.5 ring-1 ring-outline-variant/10">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
        <span className="material-symbols-outlined text-[16px] text-primary-container">{icon}</span>
        {title}
      </div>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-on-surface">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ProgramRequirements({ university, programs }: ProgramRequirementsProps) {
  const t = useTranslations('Ui.requirements')
  const td = useDataTr()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div className="overflow-hidden rounded-2xl bg-surface-container-low ring-1 ring-outline-variant/20">
      {programs.map((p, i) => {
        const field = mapProgramToField(p.name, university.fields)
        const reqs = getRequirementSet(university.location.country, university.id, field)
        const isOpen = open === i
        return (
          <div key={i} className="border-b border-outline-variant/20 last:border-b-0">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-variant/40"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-on-surface">{td(p.name)}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-on-surface-variant">
                  {p.tuition && (
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">payments</span>
                      {td(p.tuition)}
                    </span>
                  )}
                  {p.duration && (
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">schedule</span>
                      {td(p.duration)}
                    </span>
                  )}
                </div>
              </div>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  isOpen ? 'bg-accent text-[#0a1628]' : 'bg-primary/10 text-primary-container'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                  expand_more
                </span>
              </span>
            </button>
            {isOpen && (
              <div className="animate-fade-in-up px-4 pb-4">
                <div className="mb-3 flex items-center gap-2 rounded-xl bg-primary/10 px-3.5 py-2.5">
                  <span className="material-symbols-outlined text-[18px] text-primary-container">task_alt</span>
                  <p className="text-sm font-medium text-on-surface">
                    {t('general', { program: td(p.name), university: td(university.name) })}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <RequirementList title={t('grades')} icon="grading" items={reqs.grades.map(td)} />
                  <RequirementList title={t('subjects')} icon="menu_book" items={reqs.subjects.map(td)} />
                  <RequirementList title={t('language')} icon="translate" items={reqs.language.map(td)} />
                  <RequirementList title={t('documents')} icon="folder_shared" items={reqs.certificates.map(td)} />
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
                  {t('note')}
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
