import { describe, expect, it } from 'vitest'
import { getUpcomingInterviews } from '../services/interviewService'
import type { Interview } from '../database/schema'

function interview(id: string, overrides: Partial<Interview>): Interview {
  return {
    id,
    applicationId: 'application-1',
    roundNumber: 1,
    roundType: 'Technical',
    result: 'Scheduled',
    topics: [],
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

describe('interview schedule', () => {
  it('includes scheduled and rescheduled rounds only', () => {
    const result = getUpcomingInterviews([
      interview('1', { interviewDate: '2026-12-05' }),
      interview('2', { interviewDate: '2026-12-04', result: 'Passed' }),
      interview('3', { interviewDate: '2026-12-03', result: 'Rescheduled' }),
    ])
    expect(result.map((item) => item.id)).toEqual(['3', '1'])
  })
})
