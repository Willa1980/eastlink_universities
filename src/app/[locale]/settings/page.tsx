import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import SettingsContent from './settings-content'

export const metadata: Metadata = {
  title: 'Settings | EastLink University Finder',
  description: 'Personalize your EastLink experience — appearance, notifications, location and accessibility.',
}

export default function SettingsPage() {
  return (
    <Layout activeNav="home">
      <SettingsContent />
    </Layout>
  )
}
