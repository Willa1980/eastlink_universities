'use client'

import { Link } from '@/i18n/navigation'
import type { Scholarship } from '@/data/scholarships'

interface ScholarshipCardProps {
  scholarship: Scholarship
}

export default function ScholarshipCard({ scholarship }: ScholarshipCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <h3 className="text-base font-bold text-on-surface leading-snug">{scholarship.name}</h3>
          <p className="text-sm text-on-surface-variant">{scholarship.provider}</p>
        </div>
        <span className="shrink-0 rounded-full bg-surface-variant px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
          {scholarship.source}
        </span>
      </div>

      <p className="text-xl font-bold text-primary">{scholarship.amount}</p>

      <div className="flex items-center gap-1 text-sm text-on-surface-variant">
        <span className="material-symbols-outlined text-[16px]">event</span>
        Deadline: {scholarship.deadline}
      </div>

      <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-2">{scholarship.description}</p>

      <Link
        href={`/scholarships/${scholarship.id}`}
        className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-fixed-dim"
      >
        View Details
      </Link>
    </div>
  )
}
