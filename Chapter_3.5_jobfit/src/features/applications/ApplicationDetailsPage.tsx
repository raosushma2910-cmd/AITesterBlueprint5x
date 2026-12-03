import { ArrowLeft, Archive, Pencil } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Activity, ApplicationStatus, JobApplication } from '../../database/schema'
import {
  APPLICATION_STATUSES,
  getApplication,
  getApplicationActivities,
  setApplicationArchived,
  transitionApplication,
  updateApplication,
} from '../../services/applicationService'
import { JobFormModal } from './JobFormModal'

export function ApplicationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [application, setApplication] = useState<JobApplication>()
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)

  async function load() {
    if (!id) return
    setLoading(true)
    setApplication(await getApplication(id))
    setActivities(await getApplicationActivities(id))
    setLoading(false)
  }

  useEffect(() => {
    let active = true
    if (!id) return
    Promise.all([getApplication(id), getApplicationActivities(id)]).then(([record, history]) => {
      if (active) {
        setApplication(record)
        setActivities(history)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [id])

  async function changeStatus(status: ApplicationStatus) {
    if (!application) return
    setApplication(await transitionApplication(application, status))
    await load()
  }

  async function save(values: Parameters<ComponentProps<typeof JobFormModal>['onSave']>[0]) {
    if (!application) return
    await updateApplication({
      ...application,
      ...values,
      tags: values.tags ? values.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : [],
      jobUrl: values.jobUrl || undefined,
      companyUrl: values.companyUrl || undefined,
    })
    setEditOpen(false)
    await load()
  }

  if (loading) return <div className="pipeline-loading">Loading application...</div>
  if (!application) return <section className="feature-placeholder"><h2>Application not found</h2><button className="secondary-button" type="button" onClick={() => navigate('/pipeline')}>Back to pipeline</button></section>

  return (
    <section className="details-page">
      <button className="back-button" type="button" onClick={() => navigate('/pipeline')}><ArrowLeft size={17} /> Back to pipeline</button>
      <header className="details-header">
        <div>
          <p className="feature-kicker">{application.companyName}</p>
          <h1>{application.jobTitle}</h1>
          <p>{[application.location, application.workMode, application.employmentType].filter(Boolean).join(' • ') || 'Location not specified'}</p>
        </div>
        <div className="details-actions">
          <button className="secondary-button" type="button" onClick={() => setEditOpen(true)}><Pencil size={16} /> Edit</button>
          <button className="secondary-button" type="button" onClick={async () => { await setApplicationArchived(application, !application.archived); await load() }}>
            <Archive size={16} /> {application.archived ? 'Restore' : 'Archive'}
          </button>
        </div>
      </header>

      <div className="details-grid">
        <main className="details-main">
          <section className="details-card">
            <h2>Application status</h2>
            <div className="status-actions">
              {APPLICATION_STATUSES.map((status) => (
                <button
                  type="button"
                  key={status}
                  className={application.status === status ? 'is-active' : ''}
                  onClick={() => void changeStatus(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </section>

          <section className="details-card">
            <h2>Job overview</h2>
            {application.jobDescription ? <p className="job-description">{application.jobDescription}</p> : <p className="muted-copy">No job description saved.</p>}
            {application.tags.length > 0 && <div className="tag-list">{application.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
            {application.notes && <div className="detail-note"><b>Notes</b><p>{application.notes}</p></div>}
          </section>
        </main>

        <aside className="details-aside">
          <section className="details-card">
            <h2>Timeline</h2>
            <div className="timeline">
              {activities.map((activity) => (
                <div className="timeline-item" key={activity.id}>
                  <span className="timeline-dot" />
                  <div>
                    <b>{activity.type}</b>
                    {activity.previousStatus && activity.nextStatus && <p>{activity.previousStatus} → {activity.nextStatus}</p>}
                    <time>{new Date(activity.occurredAt).toLocaleString()}</time>
                  </div>
                </div>
              ))}
              {activities.length === 0 && <p className="muted-copy">No activity recorded.</p>}
            </div>
          </section>
        </aside>
      </div>

      <JobFormModal open={editOpen} application={application} onClose={() => setEditOpen(false)} onSave={(values) => void save(values)} />
    </section>
  )
}
