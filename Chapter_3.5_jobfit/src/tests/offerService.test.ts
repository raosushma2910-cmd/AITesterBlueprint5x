import { describe, expect, it } from 'vitest'
import { compareOffers } from '../services/offerService'
import type { Offer } from '../database/schema'

function offer(id: string, overrides: Partial<Offer>): Offer {
  return {
    id,
    applicationId: 'application-1',
    company: 'Example',
    jobTitle: 'QA Lead',
    currency: 'INR',
    status: 'Received',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

describe('offer comparisons', () => {
  it('uses offered CTC as the comparison total', () => {
    const result = compareOffers([offer('1', { offeredCtc: 1800000, fixedSalary: 1500000, variableSalary: 300000 })])
    expect(result[0].total).toBe(1800000)
  })

  it('falls back to fixed salary when offered CTC is missing', () => {
    const result = compareOffers([offer('1', { fixedSalary: 1500000 })])
    expect(result[0].total).toBe(1500000)
  })
})
