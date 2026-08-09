'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function StudentQr({ value, size = 200 }: { value: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    QRCode.toDataURL(value, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: size,
      color: { dark: '#001e40', light: '#ffffff' },
    })
      .then((url) => {
        if (alive) setDataUrl(url)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [value, size])

  if (!dataUrl) {
    return (
      <div
        className="flex items-center justify-center rounded-xl bg-white"
        style={{ width: size, height: size }}
      >
        <span className="material-symbols-outlined animate-pulse text-3xl text-primary/30">qr_code_2</span>
      </div>
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUrl} alt="Student ID QR code" width={size} height={size} className="rounded-xl" />
}
