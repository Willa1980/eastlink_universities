import 'server-only'

import { createListRepository } from './fileStore'

export interface ApplicationLead {
  id: string
  name: string
  email: string
  phone: string
  country: string
  university: string
  program: string
  intake: string
  universityId?: string
  documents?: string[]
  createdAt: string
}

export interface ContactLead {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
}

const applications = createListRepository<ApplicationLead>('applications.json')
const contactMessages = createListRepository<ContactLead>('contact.json')

export async function listApplications(): Promise<ApplicationLead[]> {
  const rows = await applications.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function addApplication(record: ApplicationLead): Promise<ApplicationLead> {
  return applications.add(record)
}

export async function listContactMessages(): Promise<ContactLead[]> {
  const rows = await contactMessages.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function addContactMessage(record: ContactLead): Promise<ContactLead> {
  return contactMessages.add(record)
}
