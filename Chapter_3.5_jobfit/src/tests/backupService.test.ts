import { describe, expect, it } from 'vitest'
import { toCsv, validateBackup } from '../services/backupService'

describe('backup validation and CSV', () => {
  it('accepts a CareerPilot backup payload', () => {
    const result = validateBackup({
      format: 'career-pilot-backup',
      version: 2,
      exportedAt: '2026-12-03T10:00:00.000Z',
      stores: { applications: [] },
    })
    expect(result.valid).toBe(true)
  })

  it('rejects an object with the wrong format', () => {
    expect(validateBackup({ format: 'other', version: 2, stores: {} }).valid).toBe(false)
  })

  it('escapes CSV values containing commas and quotes', () => {
    const csv = toCsv([{ companyName: 'Acme, Inc.', notes: 'Says "hello"' }])
    expect(csv).toContain('"Acme, Inc."')
    expect(csv).toContain('"Says ""hello"""')
  })
})
