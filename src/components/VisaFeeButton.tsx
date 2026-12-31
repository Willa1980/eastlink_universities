'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'

interface VisaFeeButtonProps {
  amountLabel: string
  amountUSD: number | null
}

export default function VisaFeeButton({ amountLabel, amountUSD }: VisaFeeButtonProps) {
  const t = useTranslations('Visa')
  const href = `/payments?purpose=${encodeURIComponent('Visa processing')}${amountUSD ? `&amount=${amountUSD}` : ''}`

  return (
    <Link
      href={href}
      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
    >
      <span className="material-symbols-outlined text-[18px]">payments</span>
      {t('payVisaFee', { amount: amountLabel })}
    </Link>
  )
}