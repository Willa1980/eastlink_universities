'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useAppSettings, type TextSize, type ThemeMode } from '@/lib/useAppSettings'
import { usePush } from '@/lib/usePush'
import { useInstallPrompt } from '@/lib/useInstallPrompt'
import { useOffline } from '@/lib/useOffline'
import { getCurrentPosition } from '@/lib/location'
import LogoutButton from '@/components/LogoutButton'
import PasswordSettings from '@/components/PasswordSettings'

function Card({
  icon,
  title,
  desc,
  children,
}: {
  icon: string
  title: string
  desc?: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <span className="material-symbols-outlined">{icon}</span>
        </span>
        <div className="min-w-0">
          <h2 className="font-headline-sm text-headline-sm font-bold text-primary">{title}</h2>
          {desc && <p className="text-sm text-on-surface-variant">{desc}</p>}
        </div>
      </div>
      <div className="divide-y divide-outline-variant/10">{children}</div>
    </div>
  )
}

function Row({
  title,
  desc,
  children,
}: {
  title: string
  desc?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-on-surface">{title}</p>
        {desc && <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Switch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${
        checked ? 'bg-accent' : 'bg-surface-container-high'
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all duration-300 ${
          checked ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  )
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex rounded-xl bg-surface-container-low p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-300 ${
            value === o.value
              ? 'bg-primary text-on-primary shadow'
              : 'text-on-surface-variant hover:bg-primary/10'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function StatusChip({ tone, children }: { tone: 'ok' | 'warn' | 'off'; children: React.ReactNode }) {
  const styles =
    tone === 'ok'
      ? 'bg-secondary/10 text-secondary'
      : tone === 'warn'
        ? 'bg-accent/15 text-accent'
        : 'bg-outline-variant/40 text-on-surface-variant'
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${styles}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}

export default function SettingsContent() {
  const t = useTranslations('Settings')
  const { state, update } = useAppSettings()
  const { permission, requestPermission, sendTest } = usePush()
  const { canInstall, installed, promptInstall } = useInstallPrompt()
  const online = useOffline()
  const [locationBusy, setLocationBusy] = useState(false)
  const [locationError, setLocationError] = useState('')

  const themeOptions: { value: ThemeMode; label: string }[] = [
    { value: 'light', label: t('themeLight') },
    { value: 'system', label: t('themeSystem') },
    { value: 'dark', label: t('themeDark') },
  ]
  const textOptions: { value: TextSize; label: string }[] = [
    { value: 'sm', label: t('textStandard') },
    { value: 'md', label: t('textLarge') },
    { value: 'lg', label: t('textExtraLarge') },
  ]

  const handleEnableNotifications = async () => {
    const perm = await requestPermission()
    update({ notificationsEnabled: perm === 'granted' })
  }

  const handleEnableLocation = async () => {
    if (locationBusy) return
    setLocationBusy(true)
    setLocationError('')
    const coords = await getCurrentPosition()
    if (coords) {
      try {
        window.localStorage.setItem('eastlink:location', JSON.stringify(coords))
      } catch {
        // storage unavailable — the toggle still works for the session
      }
      update({ locationEnabled: true })
    } else {
      setLocationError(t('locationDenied'))
    }
    setLocationBusy(false)
  }

  const handleDisableLocation = () => {
    try {
      window.localStorage.removeItem('eastlink:location')
    } catch {
      // storage unavailable
    }
    update({ locationEnabled: false })
  }

  return (
    <div className="px-container-margin pt-stack-md">
      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-a to-brand-b text-white shadow-lg">
          <span className="material-symbols-outlined text-2xl">settings</span>
        </span>
        <div>
          <h1 className="font-headline-md text-headline-md font-bold text-primary">{t('title')}</h1>
          <p className="text-sm text-on-surface-variant">{t('subtitle')}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* Appearance */}
        <Card icon="palette" title={t('appearance')}>
          <Row title={t('darkMode')} desc={t('darkMode')}>
            <Segmented options={themeOptions} value={state.theme} onChange={(theme) => update({ theme })} />
          </Row>
          <Row title={t('textSize')} desc={t('textSizeDesc')}>
            <Segmented options={textOptions} value={state.textSize} onChange={(textSize) => update({ textSize })} />
          </Row>
        </Card>

        {/* Accessibility */}
        <Card icon="accessibility_new" title={t('accessibility')}>
          <Row title={t('reducedMotion')} desc={t('reducedMotionDesc')}>
            <Switch checked={state.reducedMotion} onChange={() => update({ reducedMotion: !state.reducedMotion })} />
          </Row>
          <Row title={t('highContrast')} desc={t('highContrastDesc')}>
            <Switch checked={state.highContrast} onChange={() => update({ highContrast: !state.highContrast })} />
          </Row>
        </Card>

        {/* Notifications */}
        <Card icon="notifications_active" title={t('notifications')} desc={t('notificationsDesc')}>
          <Row title={t('notifications')}>
            {permission === 'granted' ? (
              <div className="flex flex-col items-end gap-2">
                <StatusChip tone="ok">{t('notificationsReady')}</StatusChip>
                <button
                  type="button"
                  onClick={sendTest}
                  className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">notifications</span>
                  {t('testNotification')}
                </button>
              </div>
            ) : permission === 'denied' ? (
              <StatusChip tone="warn">{t('notificationsDenied')}</StatusChip>
            ) : permission === 'unsupported' ? (
              <StatusChip tone="off">{t('notificationsUnsupported')}</StatusChip>
            ) : (
              <button
                type="button"
                onClick={handleEnableNotifications}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow transition-all active:scale-95"
              >
                {t('enableNotifications')}
              </button>
            )}
          </Row>
        </Card>

        {/* Location */}
        <Card icon="near_me" title={t('locationServices')} desc={t('locationServicesDesc')}>
          <Row title={t('locationServices')}>
            {state.locationEnabled ? (
              <div className="flex flex-col items-end gap-2">
                <StatusChip tone="ok">{t('locationEnabled')}</StatusChip>
                <Switch checked onChange={handleDisableLocation} />
              </div>
            ) : (
              <div className="flex flex-col items-end gap-2">
                {locationError && (
                  <span className="max-w-[200px] text-right text-[11px] font-medium text-error">{locationError}</span>
                )}
                <button
                  type="button"
                  onClick={handleEnableLocation}
                  disabled={locationBusy}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow transition-all active:scale-95 disabled:opacity-50"
                >
                  {locationBusy ? '…' : t('enableLocation')}
                </button>
              </div>
            )}
          </Row>
        </Card>

        {/* Offline */}
        <Card icon="offline_bolt" title={t('offline')} desc={t('offlineDesc')}>
          <Row title={t('offline')}>
            <StatusChip tone={online ? 'ok' : 'warn'}>{online ? t('online') : t('offlineNow')}</StatusChip>
          </Row>
        </Card>

        {/* Mobile app */}
        <Card icon="phone_iphone" title={t('app')} desc={t('appDesc')}>
          <Row title={t('app')}>
            {installed ? (
              <StatusChip tone="ok">{t('installed')}</StatusChip>
            ) : canInstall ? (
              <button
                type="button"
                onClick={() => promptInstall()}
                className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-on-accent shadow transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                {t('install')}
              </button>
            ) : (
              <StatusChip tone="off">{t('installHint')}</StatusChip>
            )}
          </Row>
        </Card>

        {/* Student ID */}
        <Card icon="contactless" title={t('studentId')} desc={t('studentIdDesc')}>
          <Row title={t('studentId')}>
            <Link
              href="/id"
              className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
              {t('openStudentId')}
            </Link>
          </Row>
        </Card>

        {/* Password */}
        <Card icon="key" title={t('password')} desc={t('passwordDesc')}>
          <PasswordSettings />
        </Card>

        {/* Account */}
        <Card icon="account_circle" title={t('account')} desc={t('accountDesc')}>
          <div className="py-1">
            <LogoutButton />
          </div>
        </Card>
      </div>
    </div>
  )
}
