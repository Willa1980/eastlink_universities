import 'server-only'

import { createListRepository } from './fileStore'

export type ApplicationStatusLead =
  | 'submitted'
  | 'under_review'
  | 'shortlisted'
  | 'interview_required'
  | 'accepted'
  | 'rejected'
  | 'waitlisted'
  | 'withdrawn'

export interface ApplicationComment {
  id: string
  authorId: string
  authorName: string
  authorRole: 'admin' | 'university_admin' | 'student'
  message: string
  createdAt: string
}

export interface ApplicationLead {
  id: string
  name: string
  email: string
  phone: string
  country: string
  university: string
  universityId?: string
  program: string
  intake: string
  status: ApplicationStatusLead
  documents?: string[]
  requiredDocuments?: Array<{ key: string; label: string; required: boolean }>
  missingDocuments?: string[]
  comments?: ApplicationComment[]
  reviewedBy?: string
  reviewedAt?: string
  createdAt: string
  updatedAt: string
}

export interface ContactLead {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

const applications = createListRepository<ApplicationLead>('applications.json')
const contactMessages = createListRepository<ContactLead>('contact.json')

export async function listApplications(): Promise<ApplicationLead[]> {
  const rows = await applications.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function getApplication(id: string): Promise<ApplicationLead | undefined> {
  return applications.get(id)
}

export async function addApplication(record: Omit<ApplicationLead, 'status' | 'comments' | 'updatedAt'> & Partial<ApplicationLead>): Promise<ApplicationLead> {
  const now = new Date().toISOString()
  const app: ApplicationLead = {
    ...(record as ApplicationLead),
    status: (record.status as ApplicationStatusLead) ?? 'submitted',
    comments: record.comments ?? [],
    updatedAt: now,
    createdAt: record.createdAt ?? now,
  }
  return applications.add(app)
}

export async function updateApplication(id: string, patch: Partial<ApplicationLead>): Promise<ApplicationLead | undefined> {
  const now = new Date().toISOString()
  await applications.update(id, { ...patch, updatedAt: now } as Partial<ApplicationLead>)
  const updated = await applications.get(id)
  if ((patch as any).status && updated?.email) {
    try {
      const { sendNotification } = await import('./notify')
      await sendNotification({
        channel: 'email',
        to: updated.email,
        subject: `Application update — ${String(updated.status).replace(/_/g, ' ')}`,
        body: `Your application to ${updated.university} (${updated.program}) is now: ${String(updated.status).replace(/_/g, ' ')}.`,
      })
    } catch {}
  }
  return updated
}

export async function addApplicationComment(
  id: string,
  comment: Omit<ApplicationComment, 'id' | 'createdAt'>,
): Promise<ApplicationComment | undefined> {
  const app = await applications.get(id)
  if (!app) return undefined
  const now = new Date().toISOString()
  const c: ApplicationComment = {
    ...comment,
    id: makeId('CM'),
    createdAt: now,
  }
  const comments = [...(app.comments ?? []), c]
  await applications.update(id, { comments, updatedAt: now })
  if (app.email) {
    try {
      const { sendNotification } = await import('./notify')
      await sendNotification({
        channel: 'email',
        to: app.email,
        subject: 'New comment on your application',
        body: `${comment.authorName} left a comment on your application to ${app.university}: ${comment.message}`,
      })
    } catch {}
  }
  return c
}

export async function deleteApplication(id: string): Promise<boolean> {
  const r = await (applications as unknown as { remove: (id: string) => Promise<unknown> }).remove(id)
  return Boolean(r)
}

export async function listContactMessages(): Promise<ContactLead[]> {
  const rows = await contactMessages.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function addContactMessage(record: ContactLead): Promise<ContactLead> {
  return contactMessages.add(record)
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  return contactMessages.remove(id)
}
