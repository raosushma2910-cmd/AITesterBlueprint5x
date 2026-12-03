import { describe, expect, it } from 'vitest'
import { getTransitionApplicationDate } from '../services/applicationService'

describe('application status date rules', () => {
  it('sets the application date when moving from Wishlist to Applied', () => {
    expect(getTransitionApplicationDate('Wishlist', 'Applied', undefined, '2026-12-03T10:30:00.000Z'))
      .toBe('2026-12-03')
  })

  it('does not overwrite an existing application date', () => {
    expect(getTransitionApplicationDate('Wishlist', 'Applied', '2026-11-01', '2026-12-03T10:30:00.000Z'))
      .toBe('2026-11-01')
  })

  it('does not change the application date during later transitions', () => {
    expect(getTransitionApplicationDate('Applied', 'Interview', '2026-11-01', '2026-12-03T10:30:00.000Z'))
      .toBe('2026-11-01')
  })
})
