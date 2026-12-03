import { Plus, Target, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Goal, JobApplication } from '../../database/schema'
import { deleteRecord, getAllRecords, putRecord } from '../../database/repositories'
import { getApplications } from '../../services/applicationService'
import { calculateConversionMetrics, filterApplications } from '../../services/analyticsService'

export function AnalyticsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [company, setCompany] = useState('')
  const [status, setStatus] = useState('')
  const [goalName, setGoalName] = useState('')
  const [goalTarget, setGoalTarget] = useState('10')
  const [goalPeriod, setGoalPeriod] = useState<Goal['period']>('week')
  const [goalOpen, setGoalOpen] = useState(false)

  async function load() {
    setApplications(await getApplications(true))
    setGoals((await getAllRecords('goals')).map((goal) => ({ ...goal, current: goal.current ?? 0 })))
  }

  useEffect(() => {
    let active = true
    Promise.all([getApplications(true), getAllRecords('goals')]).then(([applicationRecords, goalRecords]) => {
      if (active) {
        setApplications(applicationRecords)
        setGoals(goalRecords.map((goal) => ({ ...goal, current: goal.current ?? 0 })))
      }
    })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(
    () => filterApplications(applications, { company: company || undefined, status: status || undefined }),
    [applications, company, status],
  )
  const metrics = useMemo(() => calculateConversionMetrics(filtered), [filtered])
  const companies = useMemo(
    () => [...new Set(applications.map((application) => application.companyName))].sort(),
    [applications],
  )

  async function saveGoal() {
    if (!goalName.trim()) return
    const timestamp = new Date().toISOString()
    await putRecord('goals', {
      id: crypto.randomUUID(),
      name: goalName.trim(),
      target: Number(goalTarget),
      period: goalPeriod,
      current: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    setGoalName('')
    setGoalTarget('10')
    setGoalOpen(false)
    await load()
  }

  async function incrementGoal(goal: Goal) {
    await putRecord('goals', { ...goal, current: Math.min(goal.current + 1, goal.target), updatedAt: new Date().toISOString() })
    await load()
  }

  async function deleteGoal(goal: Goal) {
    if (!window.confirm(`Delete the "${goal.name}" goal?`)) return
    await deleteRecord('goals', goal.id)
    await load()
  }

  return (
    <section className="analytics-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Performance reports</p><h1>Analytics & Goals</h1></div>
        <button className="primary-button" type="button" onClick={() => setGoalOpen(true)}><Plus size={17} /> Add goal</button>
      </header>

      <div className="analytics-filters">
        <label><span>Company</span><select value={company} onChange={(event) => setCompany(event.target.value)}><option value="">All companies</option>{companies.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{['Wishlist', 'Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected'].map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>

      <div className="metric-grid">
        <article><span><TrendingUp size={17} /></span><div><strong>{metrics.appliedToInterview}%</strong><p>Applied to interview</p></div></article>
        <article><span><Target size={17} /></span><div><strong>{metrics.interviewToOffer}%</strong><p>Interview to offer</p></div></article>
        <article><span><TrendingUp size={17} /></span><div><strong>{metrics.rejectionRate}%</strong><p>Rejection rate</p></div></article>
        <article><span><Target size={17} /></span><div><strong>{filtered.length}</strong><p>Applications in report</p></div></article>
      </div>

      <div className="analytics-grid">
        <section className="details-card">
          <h2>Applications by status</h2>
          <div className="analytics-status-list">
            {['Wishlist', 'Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected'].map((item) => {
              const count = filtered.filter((application) => application.status === item).length
              const percentage = filtered.length ? Math.round((count / filtered.length) * 100) : 0
              return (
                <div key={item}>
                  <div><span>{item}</span><b>{count}</b></div>
                  <div className="progress-track"><span style={{ width: `${percentage}%` }} /></div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="details-card">
          <h2>Personal goals</h2>
          <div className="goal-list">
            {goals.map((goal) => {
              const percentage = goal.target ? Math.min(100, Math.round((goal.current / goal.target) * 100)) : 0
              return (
                <article key={goal.id}>
                  <div className="goal-list-heading"><div><b>{goal.name}</b><span>{goal.current} / {goal.target} • per {goal.period}</span></div><button type="button" onClick={() => void incrementGoal(goal)}>+ Progress</button></div>
                  <div className="progress-track"><span style={{ width: `${percentage}%` }} /></div>
                  <div className="goal-list-footer"><span>{percentage}% complete</span><button type="button" onClick={() => void deleteGoal(goal)}>Delete</button></div>
                </article>
              )
            })}
            {goals.length === 0 && <p className="muted-copy">No personal targets yet.</p>}
          </div>
        </section>
      </div>

      {goalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setGoalOpen(false)}>
          <section className="modal-panel small-modal" role="dialog" aria-modal="true" aria-labelledby="goal-title">
            <header className="modal-header"><div><p className="feature-kicker">Personal target</p><h2 id="goal-title">Add goal</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setGoalOpen(false)}>×</button></header>
            <div className="job-form">
              <div className="form-grid">
                <label className="form-wide"><span>Goal name</span><input value={goalName} onChange={(event) => setGoalName(event.target.value)} placeholder="Applications per week" /></label>
                <label><span>Target</span><input type="number" min="1" value={goalTarget} onChange={(event) => setGoalTarget(event.target.value)} /></label>
                <label><span>Period</span><select value={goalPeriod} onChange={(event) => setGoalPeriod(event.target.value as Goal['period'])}><option value="week">Week</option><option value="month">Month</option></select></label>
              </div>
              <footer className="modal-footer"><button className="secondary-button" type="button" onClick={() => setGoalOpen(false)}>Cancel</button><button className="primary-button" type="button" onClick={() => void saveGoal()}>Save goal</button></footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
