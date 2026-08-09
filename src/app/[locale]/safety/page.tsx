import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import SafetyContent from './safety-content'

export const metadata: Metadata = {
  title: 'Safety & Emergency Contacts | EastLink',
  description: 'Emergency numbers, police, ambulance and student helplines for every East African study destination, plus safety tips for international students.',
}

export default function SafetyPage() {
  return (
    <Layout activeNav="explore">
      <SafetyContent />
    </Layout>
  )
}
