'use client'

import { useSyncExternalStore } from 'react'
import TopAppBar from './TopAppBar'
import BottomNav from './BottomNav'

interface LayoutProps {
  children: React.ReactNode
  activeNav?: 'home' | 'explore' | 'saved' | 'compare' | 'profile'
}

const emptySubscribe = () => () => {}

export default function Layout({ children, activeNav }: LayoutProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false)

  return (
    <>
      <TopAppBar />
      <main
        className={`flex flex-col gap-stack-md pb-24 md:pb-0 transition-all duration-500 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        {children}
      </main>
      <BottomNav active={activeNav} />
    </>
  )
}
