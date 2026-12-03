import { getAllRecords, putRecord } from '../database/repositories'
import type { FollowUp } from '../database/schema'

function createId() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

export type FollowUpInput = Omit<FollowUp, 'id' | 'createdAt' | 'updatedAt'>

export async function createFollowUp(input: FollowUpInput) {
  const timestamp = now()
  const followUp: FollowUp = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('followUps', followUp)
  return followUp
}

export async function updateFollowUp(followUp: FollowUp) {
  const updated = { ...followUp, updatedAt: now() }
  await putRecord('followUps', updated)
  return updated
}

export async function getFollowUps() {
  return getAllRecords('followUps')
}

export function getFollowUpSection(followUp: FollowUp, nowValue = new Date()) {
  if (followUp.completed) return 'Completed'
  const scheduled = new Date(followUp.snoozedUntil || followUp.scheduledAt)
  const today = new Date(nowValue)
  today.setHours(0, 0, 0, 0)
  const scheduledDay = new Date(scheduled)
  scheduledDay.setHours(0, 0, 0, 0)
  if (scheduledDay.getTime() < today.getTime()) return 'Overdue'
  if (scheduledDay.getTime() === today.getTime()) return 'Today'
  return 'Upcoming'
}
