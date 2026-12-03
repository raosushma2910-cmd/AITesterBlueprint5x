import type { JobApplication } from '../database/schema'

export function calculateConversionMetrics(applications: JobApplication[]) {
  const appliedCount = applications.filter((application) =>
    ['Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected'].includes(application.status),
  ).length
  const interviewCount = applications.filter((application) =>
    ['Interview', 'Offer', 'Rejected'].includes(application.status),
  ).length
  const offerCount = applications.filter((application) => application.status === 'Offer').length
  const rejectedCount = applications.filter((application) => application.status === 'Rejected').length

  return {
    appliedToInterview: appliedCount ? Math.round((interviewCount / appliedCount) * 100) : 0,
    interviewToOffer: interviewCount ? Math.round((offerCount / interviewCount) * 100) : 0,
    rejectionRate: applications.length ? Math.round((rejectedCount / applications.length) * 100) : 0,
  }
}

export function filterApplications(
  applications: JobApplication[],
  filters: { company?: string; status?: string; source?: string },
) {
  return applications.filter((application) =>
    (!filters.company || application.companyName === filters.company) &&
    (!filters.status || application.status === filters.status) &&
    (!filters.source || (application as JobApplication & { source?: string }).source === filters.source),
  )
}
