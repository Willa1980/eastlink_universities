'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import AuthShell from '@/components/AuthShell'
import SocialLogin from '@/components/SocialLogin'
import CredentialsForm from '@/components/CredentialsForm'

export default function LoginContent({
  next,
  providers,
}: {
  next?: string
  providers: string[]
}) {
  const t = useTranslations('Auth')

  return (
    <AuthShell
      icon="login"
      title={t('loginTitle')}
      subtitle={t('loginSubtitle')}
      footer={
        <p className="text-center text-sm text-white/65">
          {t('noAccount')}{' '}
          <Link href="/signup" className="font-semibold text-accent transition-colors hover:text-white">
            {t('createOne')}
          </Link>
        </p>
      }
    >
      <CredentialsForm mode="login" />
      <SocialLogin next={next} enabled={providers} />
    </AuthShell>
  )
}
