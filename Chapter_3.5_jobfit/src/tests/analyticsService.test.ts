import { describe, expect, it } from 'vitest'
import { calculateConversionMetrics, filterApplications } from '../services/analyticsService'
import type { JobApplication } from '../database/schema'

function application(id: string, status: JobApplication['status']): JobApplication {
  return {
    id,
    companyName: 'Example',
    jobTitle: 'QA Lead',
    status,
    dateAdded: '2026-12-01T10:00:00.000Z',
    priority: 'Medium',
    tags: [],
    archived: false,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  }
}

describe('analytics calculations', () => {
  it('calculates stage counts without double-counting applications', () => {
    const result = calculateConversionMetrics([
      application('1', 'Applied'),
      application('2', 'Interview'),
      application('3', 'Offer'),
      application('4', 'Rejected'),
    ])
    expect(result.appliedToInterview).toBe(75)
    expect(result.interviewToOffer).toBe(33)
    expect(result.rejectionRate).toBe(25)
  })

  it('handles empty datasets', () => {
    expect(calculateConversionMetrics([])).toEqual({
      appliedToInterview: 0,
      interviewToOffer: 0,
      rejectionRate: 0,
    })
  })

  it('filters by company and status', () => {
    const applications = [application('1', 'Applied'), { ...application('2', 'Offer'), companyName: 'Other' }]
    expect(filterApplications(applications, { company: 'Example', status: 'Applied' })).toHaveLength(1)
  })
})
