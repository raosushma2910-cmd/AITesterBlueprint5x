import { getAllRecords, getRecord, putRecord } from '../database/repositories'
import type { ApplicationStatus, JobApplication } from '../database/schema'

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Wishlist',
  'Applied',
  'Follow-up',
  'Interview',
  'Offer',
  'Rejected',
]

export function getTransitionApplicationDate(
  previousStatus: ApplicationStatus,
  nextStatus: ApplicationStatus,
  existingApplicationDate: string | undefined,
  timestamp: string,
) {
  if (previousStatus === 'Wishlist' && nextStatus === 'Applied' && !existingApplicationDate) {
    return timestamp.slice(0, 10)
  }
  return existingApplicationDate
}

function createId() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

export async function createApplication(input: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt' | 'dateAdded'>) {
  const timestamp = now()
  const application: JobApplication = {
    ...input,
    id: createId(),
    dateAdded: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('applications', application)

  await putRecord('activities', {
    id: createId(),
    applicationId: application.id,
    type: 'Job added',
    occurredAt: timestamp,
    nextStatus: application.status,
    createdAt: timestamp,
    updatedAt: timestamp,
  })

  return application
}

export async function updateApplication(application: JobApplication) {
  const updated = { ...application, updatedAt: now() }
  await putRecord('applications', updated)
  return updated
}

export async function getApplications(includeArchived = false) {
  const applications = await getAllRecords('applications')
  return includeArchived ? applications : applications.filter((application) => !application.archived)
}

export async function getApplication(id: string) {
  return getRecord('applications', id)
}

export async function getApplicationActivities(applicationId: string) {
  const activities = await getAllRecords('activities')
  return activities
    .filter((activity) => activity.applicationId === applicationId)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
}

export async function transitionApplication(application: JobApplication, nextStatus: ApplicationStatus) {
  if (application.status === nextStatus) return application

  const timestamp = now()
  const applicationDate = getTransitionApplicationDate(
    application.status,
    nextStatus,
    application.applicationDate,
    timestamp,
  )

  const updated: JobApplication = {
    ...application,
    status: nextStatus,
    applicationDate,
    updatedAt: timestamp,
  }
  await putRecord('applications', updated)

  await putRecord('activities', {
    id: createId(),
    applicationId: application.id,
    type: 'Status changed',
    occurredAt: timestamp,
    previousStatus: application.status,
    nextStatus,
    createdAt: timestamp,
    updatedAt: timestamp,
  })

  return updated
}

export async function setApplicationArchived(application: JobApplication, archived: boolean) {
  const timestamp = now()
  const updated = { ...application, archived, updatedAt: timestamp }
  await putRecord('applications', updated)
  await putRecord('activities', {
    id: createId(),
    applicationId: application.id,
    type: archived ? 'Application archived' : 'Application restored',
    occurredAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  return updated
}
