import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import PassportContent from './passport-content'

export const metadata: Metadata = {
  title: 'Passport & Travel Document Checker | EastLink',
  description: 'Check passport validity, entry requirements, required travel documents and renewal rules for studying in East Africa.',
}

export default function PassportPage() {
  return (
    <Layout activeNav="explore">
      <PassportContent />
    </Layout>
  )
}
