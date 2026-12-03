import { describe, expect, it } from 'vitest'
import { getDashboardMetrics, getPipelineDistribution } from '../services/dashboardService'
import type { JobApplication } from '../database/schema'

function application(status: JobApplication['status']): JobApplication {
  return {
    id: crypto.randomUUID(),
    companyName: 'Example',
    jobTitle: 'QA Engineer',
    status,
    dateAdded: '2026-12-01T10:00:00.000Z',
    priority: 'Medium',
    tags: [],
    archived: false,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  }
}

describe('dashboard real-data metrics', () => {
  it('counts only the recorded applications', () => {
    const applications = [
      application('Wishlist'),
      application('Applied'),
      application('Offer'),
      application('Rejected'),
    ]
    const metrics = getDashboardMetrics(applications, [], [])
    expect(metrics.total).toBe(4)
    expect(metrics.wishlist).toBe(1)
    expect(metrics.applied).toBe(1)
    expect(metrics.offers).toBe(1)
    expect(metrics.rejected).toBe(1)
  })

  it('returns a pipeline value for every lifecycle status', () => {
    const pipeline = getPipelineDistribution([application('Interview'), application('Interview')])
    expect(pipeline.find((item) => item.name === 'Interview')?.value).toBe(2)
    expect(pipeline).toHaveLength(6)
  })
})
