import type { Activity, FollowUp, Interview, JobApplication } from '../database/schema'

export function getDashboardMetrics(applications: JobApplication[], followUps: FollowUp[], interviews: Interview[]) {
  const activeStatuses = new Set(['Applied', 'Follow-up', 'Interview'])
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  const dueToday = followUps.filter((followUp) => {
    if (followUp.completed) return false
    const date = new Date(followUp.snoozedUntil || followUp.scheduledAt)
    date.setHours(0, 0, 0, 0)
    return date.getTime() === now.getTime()
  }).length

  const overdue = followUps.filter((followUp) => {
    if (followUp.completed) return false
    const date = new Date(followUp.snoozedUntil || followUp.scheduledAt)
    date.setHours(0, 0, 0, 0)
    return date.getTime() < now.getTime()
  }).length

  const upcomingInterviews = interviews.filter((interview) => {
    if (!interview.interviewDate) return false
    return interview.result === 'Scheduled' || interview.result === 'Rescheduled'
  }).length

  return {
    total: applications.length,
    active: applications.filter((application) => activeStatuses.has(application.status)).length,
    wishlist: applications.filter((application) => application.status === 'Wishlist').length,
    applied: applications.filter((application) => application.status === 'Applied').length,
    dueToday,
    overdue,
    upcomingInterviews,
    offers: applications.filter((application) => application.status === 'Offer').length,
    rejected: applications.filter((application) => application.status === 'Rejected').length,
  }
}

export function getPipelineDistribution(applications: JobApplication[]) {
  const statuses = ['Wishlist', 'Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected'] as const
  return statuses.map((status) => ({
    name: status,
    value: applications.filter((application) => application.status === status).length,
  }))
}

export function getRecentActivities(activities: Activity[], limit = 8) {
  return [...activities]
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, limit)
}
