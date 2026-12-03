import { getAllRecords, putRecord } from '../database/repositories'
import type { Recruiter, RecruiterCommunication } from '../database/schema'

function createId() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

export type RecruiterInput = Omit<Recruiter, 'id' | 'createdAt' | 'updatedAt'>

export async function getRecruiters() {
  return getAllRecords('recruiters')
}

export async function getRecruiterCommunications() {
  return getAllRecords('recruiterCommunications')
}

export async function createRecruiter(input: RecruiterInput) {
  const timestamp = now()
  const recruiter: Recruiter = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('recruiters', recruiter)
  return recruiter
}

export async function updateRecruiter(recruiter: Recruiter) {
  const updated = { ...recruiter, updatedAt: now() }
  await putRecord('recruiters', updated)
  return updated
}

export async function createRecruiterCommunication(input: Omit<RecruiterCommunication, 'id' | 'createdAt' | 'updatedAt'>) {
  const timestamp = now()
  const communication: RecruiterCommunication = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('recruiterCommunications', communication)

  const recruiters = await getRecruiters()
  const recruiter = recruiters.find((item) => item.id === input.recruiterId)
  if (recruiter) {
    await updateRecruiter({
      ...recruiter,
      lastContactDate: input.contactDate,
      nextContactDate: input.nextContactDate || recruiter.nextContactDate,
      applicationIds: input.applicationId && !recruiter.applicationIds.includes(input.applicationId)
        ? [...recruiter.applicationIds, input.applicationId]
        : recruiter.applicationIds,
    })
  }
  return communication
}
