import { describe, expect, it } from 'vitest'
import { getFollowUpSection } from '../services/followUpService'
import type { FollowUp } from '../database/schema'

function followUp(overrides: Partial<FollowUp> = {}): FollowUp {
  return {
    id: 'follow-up-1',
    applicationId: 'application-1',
    scheduledAt: '2026-12-03T10:00:00.000Z',
    type: 'Email',
    completed: false,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

describe('follow-up sections', () => {
  const now = new Date('2026-12-03T09:00:00.000Z')

  it('does not automatically complete an overdue follow-up', () => {
    expect(getFollowUpSection(followUp({ scheduledAt: '2026-12-02T10:00:00.000Z' }), now)).toBe('Overdue')
  })

  it('groups a same-day follow-up as Today', () => {
    expect(getFollowUpSection(followUp(), now)).toBe('Today')
  })

  it('groups future follow-ups as Upcoming', () => {
    expect(getFollowUpSection(followUp({ scheduledAt: '2026-12-04T10:00:00.000Z' }), now)).toBe('Upcoming')
  })

  it('groups completed follow-ups separately', () => {
    expect(getFollowUpSection(followUp({ completed: true }), now)).toBe('Completed')
  })
})
