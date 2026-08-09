'use client'

import { useEffect } from 'react'
import { initSession } from '@/lib/session'

export default function SessionSync() {
  useEffect(() => {
    void initSession()
  }, [])
  return null
}
