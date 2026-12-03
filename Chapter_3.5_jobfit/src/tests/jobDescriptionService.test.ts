import { describe, expect, it } from 'vitest'
import { compareProfileSkills, extractJobDescription } from '../services/jobDescriptionService'

describe('local job-description analyzer', () => {
  it('extracts locally recognizable skills and experience', () => {
    const result = extractJobDescription('Senior QA Engineer\nRemote\nExperience: 5 years\nRequired: Playwright, JavaScript, and Selenium')
    expect(result.skills).toContain('Playwright')
    expect(result.skills).toContain('JavaScript')
    expect(result.skills).toContain('Selenium')
    expect(result.experience).toContain('5')
  })

  it('compares exact, partial, and missing skills', () => {
    const result = compareProfileSkills(['Playwright', 'API Testing', 'Java', 'JavaScript Framework'], ['JavaScript', 'REST API', 'Java'])
    expect(result.matching).toContain('Java')
    expect(result.partial.length).toBeGreaterThan(0)
    expect(result.missing).toContain('Playwright')
  })
})
