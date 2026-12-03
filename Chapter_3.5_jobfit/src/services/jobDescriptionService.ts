const skillVocabulary = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'C#', 'SQL',
  'Playwright', 'Selenium', 'Cypress', 'Postman', 'REST API', 'GraphQL', 'Docker',
  'Kubernetes', 'Git', 'JIRA', 'Agile', 'Scrum', 'Jenkins', 'GitHub Actions',
  'Automation Testing', 'Manual Testing', 'API Testing', 'Performance Testing',
  'Security Testing', 'AI Testing', 'System Design',
]

export function extractJobDescription(text: string) {
  const normalized = text.trim()
  const lines = normalized.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  const lower = normalized.toLowerCase()
  const skills = skillVocabulary.filter((skill) => lower.includes(skill.toLowerCase()))
  const experienceMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:to\s*\d+(?:\.\d+)?\s*)?\+?\s*years?/i)
  const salaryMatch = normalized.match(/(?:₹|INR|\$|USD|LPA|CTC|salary)[^.\n]{0,40}/i)

  const educationTerms = ['bachelor', 'master', 'b.tech', 'b.e.', 'm.tech', 'degree', 'diploma']
  const education = educationTerms.filter((term) => lower.includes(term))

  return {
    title: lines.find((line) => /engineer|developer|tester|lead|architect|manager/i.test(line))?.slice(0, 100) || '',
    location: lines.find((line) => /(remote|hybrid|on[- ]?site|location|bangalore|bengaluru|mumbai|pune|hyderabad|delhi|noida)/i.test(line))?.slice(0, 100) || '',
    experience: experienceMatch?.[0] || '',
    salary: salaryMatch?.[0]?.trim() || '',
    skills,
    education,
  }
}

export function compareProfileSkills(requiredSkills: string[], profileSkills: string[]) {
  const profile = profileSkills.map((skill) => skill.trim().toLowerCase()).filter(Boolean)
  const matching: string[] = []
  const missing: string[] = []
  const partial: string[] = []

  for (const required of requiredSkills) {
    const needle = required.toLowerCase()
    if (profile.includes(needle)) {
      matching.push(required)
    } else {
      const partialMatch = profile.find((skill) => needle.includes(skill) || skill.includes(needle))
      if (partialMatch) partial.push(required)
      else missing.push(required)
    }
  }

  return { matching, missing, partial }
}
