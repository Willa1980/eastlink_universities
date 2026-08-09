'use client'

import { useState } from 'react'
import { useDeadlineReminders } from '@/lib/useDeadlineReminders'

interface DeadlineReminderButtonProps {
  id: string
  title: string
  deadline: string
  email?: string
}

export default function DeadlineReminderButton({ id, title, deadline, email }: DeadlineReminderButtonProps) {
  const { isReminded, toggle } = useDeadlineReminders()
  const [busy, setBusy] = useState(false)
  const reminded = isReminded(id)

  const onClick = async () => {
    toggle(id)
    if (reminded) return
    setBusy(true)
    try {
      await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scholarshipId: id, title, deadline, email: email ?? '' }),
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
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 disabled:opacity-50 ${
        reminded
          ? 'bg-secondary-container text-on-secondary-fixed'
          : 'border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20'
      }`}
    >
      <span className="material-symbols-outlined text-[15px]">{reminded ? 'notifications_active' : 'notifications'}</span>
      {reminded ? 'Reminder set' : busy ? 'Saving…' : 'Remind me'}
    </button>
  )
}
