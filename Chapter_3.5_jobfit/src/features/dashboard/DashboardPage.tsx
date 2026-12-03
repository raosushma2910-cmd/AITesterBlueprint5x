import { BarChart3, BriefcaseBusiness, CalendarClock, CheckCircle2, CircleDollarSign, Clock3, Layers3, ListFilter, Settings2, UserRoundSearch, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAllRecords } from '../../database/repositories'
import type { Activity, FollowUp, Interview, JobApplication } from '../../database/schema'
import { getApplications } from '../../services/applicationService'
import { getDashboardMetrics, getPipelineDistribution, getRecentActivities } from '../../services/dashboardService'
import { getFollowUps } from '../../services/followUpService'
import { getInterviews } from '../../services/interviewService'

type WidgetId = 'pipeline' | 'actions' | 'activity'

const widgetLabels: Record<WidgetId, string> = {
  pipeline: 'Application pipeline',
  actions: 'Upcoming actions',
  activity: 'Recent activity',
}

export function DashboardPage() {
  const navigate = useNavigate()
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [goals, setGoals] = useState<{ name: string; target: number; period: 'week' | 'month' }[]>([])
  const [widgetMenu, setWidgetMenu] = useState(false)
  const [widgets, setWidgets] = useState<WidgetId[]>(() => {
    const saved = localStorage.getItem('career-pilot-dashboard-widgets')
    if (!saved) return ['pipeline', 'actions', 'activity']
    try {
      const parsed = JSON.parse(saved) as WidgetId[]
      return parsed.filter((item) => item in widgetLabels)
    } catch {
      return ['pipeline', 'actions', 'activity']
    }
  })

  useEffect(() => {
    let active = true
    Promise.all([
      getApplications(),
      getFollowUps(),
      getInterviews(),
      getAllRecords('activities'),
      getAllRecords('goals'),
    ]).then(([applicationRecords, followUpRecords, interviewRecords, activityRecords, goalRecords]) => {
      if (active) {
        setApplications(applicationRecords)
        setFollowUps(followUpRecords)
        setInterviews(interviewRecords)
        setActivities(activityRecords)
        setGoals(goalRecords)
      }
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('career-pilot-dashboard-widgets', JSON.stringify(widgets))
  }, [widgets])

  const metrics = useMemo(
    () => getDashboardMetrics(applications, followUps, interviews),
    [applications, followUps, interviews],
  )
  const pipeline = useMemo(() => getPipelineDistribution(applications), [applications])
  const recentActivities = useMemo(() => getRecentActivities(activities), [activities])

  const summaryCards = [
    { label: 'Total jobs', value: metrics.total, icon: BriefcaseBusiness, route: '/pipeline', tone: 'blue' },
    { label: 'Active applications', value: metrics.active, icon: Layers3, route: '/pipeline', tone: 'cyan' },
    { label: 'Wishlist', value: metrics.wishlist, icon: ListFilter, route: '/pipeline', tone: 'violet' },
    { label: 'Applied', value: metrics.applied, icon: CheckCircle2, route: '/pipeline', tone: 'green' },
    { label: 'Follow-ups today', value: metrics.dueToday, icon: Clock3, route: '/follow-ups', tone: 'amber' },
    { label: 'Overdue follow-ups', value: metrics.overdue, icon: CalendarClock, route: '/follow-ups', tone: 'red' },
    { label: 'Upcoming interviews', value: metrics.upcomingInterviews, icon: UserRoundSearch, route: '/interviews', tone: 'blue' },
    { label: 'Offers', value: metrics.offers, icon: CircleDollarSign, route: '/offers', tone: 'green' },
    { label: 'Rejected', value: metrics.rejected, icon: XCircle, route: '/pipeline', tone: 'red' },
  ]

  const upcomingActions = [
    ...followUps
      .filter((item) => !item.completed)
      .map((item) => ({
        id: item.id,
        kind: 'Follow-up',
        date: item.snoozedUntil || item.scheduledAt,
        route: '/follow-ups',
        applicationId: item.applicationId,
      })),
    ...interviews
      .filter((item) => item.interviewDate && (item.result === 'Scheduled' || item.result === 'Rescheduled'))
      .map((item) => ({
        id: item.id,
        kind: 'Interview',
        date: `${item.interviewDate}T${item.startTime || '09:00'}`,
        route: '/interviews',
        applicationId: item.applicationId,
      })),
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8)

  function toggleWidget(widget: WidgetId) {
    setWidgets((current) => current.includes(widget)
      ? current.filter((item) => item !== widget)
      : [...current, widget])
  }

  return (
    <section className="dashboard-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Command centre</p><h1>Dashboard</h1></div>
        <div className="dashboard-actions">
          <button className="primary-button" type="button" onClick={() => navigate('/pipeline')}><BriefcaseBusiness size={16} /> Quick add job</button>
          <button className="secondary-button" type="button" onClick={() => setWidgetMenu((current) => !current)}><Settings2 size={16} /> Customize</button>
        </div>
        {widgetMenu && (
          <div className="widget-menu">
            {(['pipeline', 'actions', 'activity'] as WidgetId[]).map((widget) => (
              <label key={widget}>
                <input type="checkbox" checked={widgets.includes(widget)} onChange={() => toggleWidget(widget)} />
                {widgetLabels[widget]}
              </label>
            ))}
          </div>
        )}
      </header>

      <div className="summary-grid">
        {summaryCards.map(({ label, value, icon: Icon, route, tone }) => (
          <button className="summary-card" type="button" key={label} onClick={() => navigate(route)}>
            <span className={`summary-icon tone-${tone}`}><Icon size={18} /></span>
            <div><strong>{value}</strong><span>{label}</span></div>
          </button>
        ))}
      </div>

      {applications.length === 0 && (
        <div className="dashboard-empty">
          <BarChart3 size={22} />
          <div><b>Your dashboard is ready</b><p>Add the first job application to replace these empty counts with real search activity.</p></div>
        </div>
      )}

      <div className="dashboard-widget-grid">
        {widgets.includes('pipeline') && (
          <section className="dashboard-card pipeline-chart-card">
            <header><div><p>Application pipeline</p><b>Status distribution</b></div></header>
            <div className="pipeline-chart">
              {applications.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipeline} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'var(--active)' }} contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--border)', borderRadius: 8 }} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="muted-copy">No pipeline data yet.</p>}
            </div>
          </section>
        )}

        {widgets.includes('actions') && (
          <section className="dashboard-card">
            <header><div><p>Upcoming actions</p><b>Follow-ups and interviews</b></div></header>
            <div className="dashboard-action-list">
              {upcomingActions.map((action) => {
                const application = applications.find((item) => item.id === action.applicationId)
                return (
                  <button type="button" key={action.id} onClick={() => navigate(action.route)}>
                    <span className="action-kind">{action.kind}</span>
                    <div><b>{application ? `${application.companyName} — ${application.jobTitle}` : action.kind}</b><time>{new Date(action.date).toLocaleString()}</time></div>
                  </button>
                )
              })}
              {upcomingActions.length === 0 && <p className="muted-copy">No upcoming actions.</p>}
            </div>
          </section>
        )}

        {widgets.includes('activity') && (
          <section className="dashboard-card">
            <header><div><p>Recent activity</p><b>Application journey</b></div></header>
            <div className="dashboard-timeline">
              {recentActivities.map((activity) => {
                const application = applications.find((item) => item.id === activity.applicationId)
                return (
                  <button type="button" key={activity.id} onClick={() => navigate(`/pipeline/${activity.applicationId}`)}>
                    <span />
                    <div><b>{activity.type}</b><p>{application ? `${application.companyName} — ${application.jobTitle}` : 'Application activity'}</p><time>{new Date(activity.occurredAt).toLocaleString()}</time></div>
                  </button>
                )
              })}
              {recentActivities.length === 0 && <p className="muted-copy">No recorded activity.</p>}
            </div>
          </section>
        )}
      </div>

      {goals.length > 0 && (
        <section className="dashboard-card goal-card">
          <header><div><p>Personal goals</p><b>Active targets</b></div></header>
          <div className="goal-grid">
            {goals.map((goal) => (
              <article key={goal.name}>
                <div><b>{goal.name}</b><span>{goal.period}</span></div>
                <strong>{goal.target}</strong>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  )
}
