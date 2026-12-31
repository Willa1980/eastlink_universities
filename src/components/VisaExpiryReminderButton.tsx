'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useDeadlineReminders } from '@/lib/useDeadlineReminders'

interface VisaExpiryReminderButtonProps {
  countrySlug: string
  expiryDate: string
  email?: string
  documentNumber?: string
}

export default function VisaExpiryReminderButton({ countrySlug, expiryDate, email, documentNumber }: VisaExpiryReminderButtonProps) {
  const t = useTranslations('VisaScan')
  const { isReminded, toggle } = useDeadlineReminders()
  const [busy, setBusy] = useState(false)
  const id = `visa:${countrySlug}:${expiryDate}`
  const reminded = isReminded(id)

  const onClick = async () => {
    toggle(id)
    if (reminded) return
    setBusy(true)
    try {
      await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visaCountry: countrySlug, expiryDate, email: email ?? '', documentNumber: documentNumber ?? '' }),
      })
    } catch {
      // reminder still stored locally
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={busy}
      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all active:scale-95 disabled:opacity-50 ${
        reminded
          ? 'bg-secondary-container text-on-secondary-fixed'
          : 'border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20'
      }`}
    >
      <span className="material-symbols-outlined text-[18px]">{reminded ? 'notifications_active' : 'notifications'}</span>
      {reminded ? t('reminderSet') : busy ? t('reminderSaving') : t('remindAtExpiry')}
    </button>
  )
}