import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import PrepareContent from './prepare-content'

export const metadata: Metadata = {
  title: 'Pre-departure & Arrival Guide | EastLink',
  description: 'A step-by-step guide to preparing for your study abroad journey in East Africa — documents, finances, health, flights and your first week on campus.',
}

export default function PreparePage() {
  return (
    <Layout activeNav="explore">
      <PrepareContent />
    </Layout>
  )
}
