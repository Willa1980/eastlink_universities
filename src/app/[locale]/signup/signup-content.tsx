'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import AuthShell from '@/components/AuthShell'
import SocialLogin from '@/components/SocialLogin'
import CredentialsForm from '@/components/CredentialsForm'

export default function SignupContent({
  next,
  providers,
}: {
  next?: string
  providers: string[]
}) {
  const t = useTranslations('Auth')

  return (
    <AuthShell
      icon="person_add"
      title={t('signupTitle')}
      subtitle={t('signupSubtitle')}
      footer={
        <p className="text-center text-sm text-white/65">
          {t('haveAccount')}{' '}
          <Link href="/login" className="font-semibold text-accent transition-colors hover:text-white">
            {t('logInHere')}
          </Link>
        </p>
      }
    >
      <CredentialsForm mode="signup" />
      <SocialLogin next={next} enabled={providers} />
    </AuthShell>
  )
}
