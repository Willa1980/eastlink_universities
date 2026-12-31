'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { verifyMrz, expiryValidity, type MrzVerification } from '@/lib/visaMrz'
import { useApplications } from '@/lib/useApplications'
import VisaExpiryReminderButton from '@/components/VisaExpiryReminderButton'

type CaptureMode = 'camera' | 'upload' | null

export default function VisaDocumentScanner() {
  const t = useTranslations('VisaScan')
  const { setVisaStatus, pushAlert } = useApplications()

  const [mode, setMode] = useState<CaptureMode>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [mrzInput, setMrzInput] = useState('')
  const [result, setResult] = useState<MrzVerification | null>(null)
  const [saved, setSaved] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach((tr) => tr.stop())
    setStream(null)
  }, [stream])

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((tr) => tr.stop())
    }
  }, [stream])

  const startCamera = async () => {
    setCameraError('')
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      setStream(s)
      setMode('camera')
      setTimeout(() => {
        if (videoRef.current && s.active) {
          videoRef.current.srcObject = s
          videoRef.current.play().catch(() => {})
        }
      }, 100)
    } catch {
      setCameraError(t('cameraUnavailable'))
      setMode(null)
    }
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    setPhoto(canvas.toDataURL('image/jpeg', 0.85))
    stopCamera()
  }

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhoto(String(reader.result))
      setMode(null)
    }
    reader.readAsDataURL(file)
  }

  const runVerification = () => {
    const v = verifyMrz(mrzInput)
    setResult(v)
    setSaved(false)
    if (v.overall === 'valid' && v.expiry) {
      const validity = expiryValidity(v.expiry)
      if (validity.status !== 'expired') {
        const country = v.issuer === 'RWA' ? 'Rwanda' : v.issuer === 'KEN' ? 'Kenya' : v.issuer === 'UGA' ? 'Uganda' : v.issuer === 'TZA' ? 'Tanzania' : v.issuer === 'BDI' ? 'Burundi' : v.issuer === 'SSD' ? 'South Sudan' : v.issuer
        setVisaStatus({
          country,
          stage: 'Visa Approved',
          updatedAt: new Date().toISOString(),
          verified: true,
          verifiedAt: new Date().toISOString(),
          documentNumber: v.documentNumber,
        })
        pushAlert(country, 'Visa Approved', { verified: true, documentNumber: v.documentNumber })
        setSaved(true)
      }
    }
  }

  const countrySlug = result ? (result.issuer === 'RWA' ? 'rwanda' : result.issuer === 'KEN' ? 'kenya' : result.issuer === 'UGA' ? 'uganda' : result.issuer === 'TZA' ? 'tanzania' : result.issuer === 'BDI' ? 'burundi' : result.issuer === 'SSD' ? 'south-sudan' : result.issuer.toLowerCase()) : ''

  const validity = result?.expiry ? expiryValidity(result.expiry) : null

  const resetAll = () => {
    setMode(null)
    setPhoto(null)
    setMrzInput('')
    setResult(null)
    setSaved(false)
    stopCamera()
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Capture stage */}
      {!photo && mode !== 'camera' && (
        <section className="rounded-3xl border border-dashed border-outline-variant bg-surface-container-lowest p-6">
          <div className="mb-4 text-center">
            <span className="material-symbols-outlined text-5xl text-primary">document_scanner</span>
            <h3 className="mt-2 text-base font-bold text-on-surface">{t('captureTitle')}</h3>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-on-surface-variant">{t('captureHint')}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={startCamera}
              className="flex flex-col items-center gap-2 rounded-2xl bg-primary px-5 py-6 text-on-primary transition-all hover:shadow-lg active:scale-95"
            >
              <span className="material-symbols-outlined text-3xl">photo_camera</span>
              <span className="text-sm font-bold">{t('scanWithCamera')}</span>
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="flex flex-col items-center gap-2 rounded-2xl border border-outline-variant bg-surface px-5 py-6 text-on-surface transition-all hover:shadow-lg active:scale-95"
            >
              <span className="material-symbols-outlined text-3xl text-primary">upload_file</span>
              <span className="text-sm font-bold">{t('uploadImage')}</span>
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          {cameraError && (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-error">
              <span className="material-symbols-outlined text-[14px]">error_outline</span>
              {cameraError}
            </p>
          )}
        </section>
      )}

      {/* Live camera view */}
      {mode === 'camera' && (
        <section className="overflow-hidden rounded-3xl border border-outline-variant bg-black">
          <video ref={videoRef} playsInline muted className="max-h-96 w-full object-contain" />
          <div className="flex gap-3 bg-surface p-4">
            <button
              onClick={capturePhoto}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary transition-all hover:shadow-lg active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">camera</span>
              {t('captureButton')}
            </button>
            <button
              onClick={() => { stopCamera(); setMode(null) }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-outline-variant px-4 py-3 text-sm font-semibold text-on-surface transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
              {t('cancel')}
            </button>
          </div>
          <p className="bg-black/90 px-4 py-2 text-center text-[11px] text-white/70">{t('cameraTip')}</p>
        </section>
      )}

      {/* Captured document preview */}
      {photo && (
        <section className="overflow-hidden rounded-3xl border border-outline-variant bg-surface">
          <div className="relative">
            <img src={photo} alt={t('captureAlt')} className="max-h-80 w-full object-contain bg-black" />
            {saved && result?.overall === 'valid' && (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-on-secondary shadow-lg">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                {t('verifiedBadge')}
              </span>
            )}
          </div>
          <div className="flex gap-3 p-4">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-outline-variant px-4 py-2.5 text-xs font-semibold text-on-surface transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">replay</span>
              {t('recapture')}
            </button>
            <button
              onClick={resetAll}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-outline-variant px-4 py-2.5 text-xs font-semibold text-on-surface transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
              {t('discard')}
            </button>
          </div>
        </section>
      )}

      {/* MRZ entry */}
      <section className="rounded-3xl border border-outline-variant/20 bg-surface/70 p-5">
        <h3 className="mb-1 flex items-center gap-2 text-base font-bold text-on-surface">
          <span className="material-symbols-outlined text-[20px] text-accent">qr_code_scanner</span>
          {t('mrzTitle')}
        </h3>
        <p className="mb-4 text-xs leading-relaxed text-on-surface-variant">{t('mrzHint')}</p>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-on-surface-variant">{t('mrzLabel')}</span>
          <textarea
            value={mrzInput}
            onChange={(e) => setMrzInput(e.target.value.toUpperCase())}
            rows={3}
            spellCheck={false}
            placeholder={t('mrzPlaceholder')}
            className="w-full resize-none rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-4 py-3 font-mono text-xs leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <button
          onClick={runVerification}
          disabled={mrzInput.trim().length < 20}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-on-primary transition-all hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="material-symbols-outlined text-[18px]">verified_user</span>
          {t('verifyButton')}
        </button>
      </section>

      {/* Verification report */}
      {result && (
        <section className="animate-scale-in rounded-3xl border border-outline-variant/20 bg-surface/70 p-5">
          <div className={`mb-4 flex items-center gap-3 rounded-2xl px-4 py-3 ${
            result.overall === 'valid'
              ? 'bg-secondary-container/60 text-on-secondary-fixed'
              : 'bg-error/10 text-error'
          }`}>
            <span className="material-symbols-outlined text-2xl">
              {result.overall === 'valid' ? 'verified' : 'gpp_bad'}
            </span>
            <div>
              <p className="text-sm font-bold">
                {result.overall === 'valid' ? t('verdictValid') : t('verdictInvalid')}
              </p>
              <p className="text-[11px] opacity-80">
                {t('formatLabel', { format: result.format ?? '—' })} · {t('checksPassed', { passed: result.checks.filter((c) => c.ok).length, total: result.checks.length })}
              </p>
            </div>
          </div>

          {validity && (
            <div className={`mb-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ${
              validity.status === 'expired'
                ? 'bg-error/10 text-error'
                : validity.status === 'warning'
                  ? 'bg-accent/15 text-primary'
                  : 'bg-secondary-container/60 text-on-secondary-fixed'
            }`}>
              <span className="material-symbols-outlined text-[18px]">
                {validity.status === 'expired' ? 'event_busy' : validity.status === 'warning' ? 'event_repeat' : 'event_available'}
              </span>
              {t(`validity.${validity.status}`, { months: validity.monthsLeft ?? 0 })}
            </div>
          )}

          <ul className="flex flex-col gap-2">
            {result.checks.map((c) => (
              <li key={c.name} className="flex items-start gap-2.5 rounded-xl bg-surface-container-lowest px-3.5 py-2.5">
                <span className={`material-symbols-outlined mt-0.5 text-[16px] ${c.ok ? 'text-secondary' : 'text-error'}`}>
                  {c.ok ? 'check_circle' : 'cancel'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-on-surface">{t(`checks.${c.name}`)}</p>
                  <p className="text-[11px] text-on-surface-variant">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {result.fields.map((f) => (
              <div key={f.key} className="rounded-xl bg-surface-container-lowest px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">{t(`fields.${f.key}`)}</p>
                <p className="truncate font-mono text-xs font-bold text-on-surface">{f.value || '—'}</p>
                <p className={`truncate text-[10px] ${f.ok ? 'text-secondary' : 'text-error'}`}>{f.detail}</p>
              </div>
            ))}
          </div>

          {saved && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-secondary-container/40 px-3.5 py-2.5 text-xs font-semibold text-on-secondary-fixed">
              <span className="material-symbols-outlined text-[16px]">sync_saved_locally</span>
              {t('savedToDashboard')}
            </p>
          )}

          {result.expiry && validity && validity.status !== 'expired' && (
            <div className="mt-4">
              <VisaExpiryReminderButton
                countrySlug={countrySlug}
                expiryDate={result.expiry}
                documentNumber={result.documentNumber}
              />
            </div>
          )}
        </section>
      )}

      <p className="px-2 text-center text-[11px] leading-relaxed text-on-surface-variant">
        <span className="material-symbols-outlined align-middle text-[13px]">lock</span> {t('privacyNote')}
      </p>
    </div>
  )
}