import { getAllRecords, putRecord } from '../database/repositories'
import type { Interview } from '../database/schema'

function createId() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

export type InterviewInput = Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>

export async function getInterviews() {
  return getAllRecords('interviews')
}

export async function createInterview(input: InterviewInput) {
  const timestamp = now()
  const interview: Interview = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('interviews', interview)
  return interview
}

export async function updateInterview(interview: Interview) {
  const updated = { ...interview, updatedAt: now() }
  await putRecord('interviews', updated)
  return updated
}

export function getUpcomingInterviews(interviews: Interview[]) {
  return interviews
    .filter((interview) => interview.result === 'Scheduled' || interview.result === 'Rescheduled')
    .sort((a, b) => (a.interviewDate || '').localeCompare(b.interviewDate || ''))
}
