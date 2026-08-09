import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'News Center | EastLink University Finder',
  description: 'Education news, scholarship announcements, immigration updates and university notices across East Africa.',
}

export default function NewsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
