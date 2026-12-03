import { CalendarDays, Check, Clock3, Plus, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getApplications } from '../../services/applicationService'
import { createFollowUp, getFollowUpSection, getFollowUps, updateFollowUp } from '../../services/followUpService'
import type { FollowUp, JobApplication } from '../../database/schema'

type Draft = {
  applicationId: string
  scheduledAt: string
  type: FollowUp['type']
  contactPerson: string
  communicationMethod: FollowUp['communicationMethod']
  notes: string
}

const blankDraft: Draft = {
  applicationId: '',
  scheduledAt: new Date().toISOString().slice(0, 16),
  type: 'Email',
  contactPerson: '',
  communicationMethod: 'Email',
  notes: '',
}

export function FollowUpsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [draft, setDraft] = useState<Draft>(blankDraft)
  const [open, setOpen] = useState(false)
  const [notificationStatus, setNotificationStatus] = useState(
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
  )

  async function load() {
    setApplications(await getApplications())
    setFollowUps(await getFollowUps())
  }

  useEffect(() => {
    let active = true
    Promise.all([getApplications(), getFollowUps()]).then(([applicationRecords, followUpRecords]) => {
      if (active) {
        setApplications(applicationRecords)
        setFollowUps(followUpRecords)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const sections = useMemo(() => ({
    Overdue: followUps.filter((item) => getFollowUpSection(item) === 'Overdue'),
    Today: followUps.filter((item) => getFollowUpSection(item) === 'Today'),
    Upcoming: followUps.filter((item) => getFollowUpSection(item) === 'Upcoming'),
    Completed: followUps.filter((item) => getFollowUpSection(item) === 'Completed'),
  }), [followUps])

  async function save() {
    if (!draft.applicationId || !draft.scheduledAt) return
    await createFollowUp({
      applicationId: draft.applicationId,
      scheduledAt: new Date(draft.scheduledAt).toISOString(),
      type: draft.type,
      contactPerson: draft.contactPerson || undefined,
      communicationMethod: draft.communicationMethod,
      notes: draft.notes || undefined,
      completed: false,
    })
    setOpen(false)
    setDraft(blankDraft)
    await load()
  }

  async function completeFollowUp(followUp: FollowUp) {
    await updateFollowUp({ ...followUp, completed: true })
    await load()
  }

  async function snoozeFollowUp(followUp: FollowUp) {
    const snoozedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    await updateFollowUp({ ...followUp, snoozedUntil })
    await load()
  }

  async function requestNotifications() {
    if (typeof Notification === 'undefined') return
    setNotificationStatus(await Notification.requestPermission())
  }

  return (
    <section className="followups-page">
      <header className="feature-heading pipeline-heading">
        <div>
          <p className="feature-kicker">Communication</p>
          <h1>Follow-ups & Calendar</h1>
        </div>
        <button className="primary-button" type="button" onClick={() => setOpen(true)}><Plus size={17} /> Schedule follow-up</button>
      </header>

      <div className="notification-strip">
        <div>
          <Clock3 size={18} />
          <div>
            <b>Browser notifications</b>
            <p>{notificationStatus === 'granted'
              ? 'Enabled while this CareerPilot tab is open.'
              : notificationStatus === 'unsupported'
                ? 'Not supported in this browser.'
                : 'Permission is not granted. Reminders also remain visible in the app.'}</p>
          </div>
        </div>
        {notificationStatus !== 'granted' && notificationStatus !== 'unsupported' && (
          <button className="secondary-button" type="button" onClick={() => void requestNotifications()}>Enable</button>
        )}
      </div>

      <div className="followup-columns">
        {(['Overdue', 'Today', 'Upcoming', 'Completed'] as const).map((section) => (
          <section className="followup-column" key={section}>
            <header><span>{section}</span><b>{sections[section].length}</b></header>
            <div className="followup-list">
              {sections[section].map((followUp) => {
                const application = applications.find((item) => item.id === followUp.applicationId)
                return (
                  <article className="followup-card" key={followUp.id}>
                    <div className="followup-card-title">
                      <div>
                        <b>{application ? `${application.companyName} — ${application.jobTitle}` : 'Application'}</b>
                        <span>{followUp.type}</span>
                      </div>
                      <time>{new Date(followUp.snoozedUntil || followUp.scheduledAt).toLocaleString()}</time>
                    </div>
                    {followUp.notes && <p>{followUp.notes}</p>}
                    {!followUp.completed && (
                      <div className="followup-actions">
                        <button type="button" onClick={() => void completeFollowUp(followUp)}><Check size={14} /> Complete</button>
                        <button type="button" onClick={() => void snoozeFollowUp(followUp)}><Clock3 size={14} /> Snooze 1 day</button>
                      </div>
                    )}
                  </article>
                )
              })}
              {sections[section].length === 0 && <p className="column-empty">Nothing scheduled</p>}
            </div>
          </section>
        ))}
      </div>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="modal-panel followup-modal" role="dialog" aria-modal="true" aria-labelledby="followup-title">
            <header className="modal-header">
              <div><p className="feature-kicker">Schedule</p><h2 id="followup-title">New follow-up</h2></div>
              <button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
            </header>
            <div className="job-form">
              <div className="form-grid">
                <label className="form-wide"><span>Application *</span><select value={draft.applicationId} onChange={(event) => setDraft({ ...draft, applicationId: event.target.value })}>
                  <option value="">Select an application</option>
                  {applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}
                </select></label>
                <label><span>Date and time *</span><input type="datetime-local" value={draft.scheduledAt} onChange={(event) => setDraft({ ...draft, scheduledAt: event.target.value })} /></label>
                <label><span>Follow-up type</span><select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as FollowUp['type'] })}>
                  <option>Email</option><option>Phone call</option><option>LinkedIn</option><option>Meeting</option><option>Application</option><option>Custom</option>
                </select></label>
                <label><span>Contact person</span><input value={draft.contactPerson} onChange={(event) => setDraft({ ...draft, contactPerson: event.target.value })} /></label>
                <label><span>Communication method</span><select value={draft.communicationMethod} onChange={(event) => setDraft({ ...draft, communicationMethod: event.target.value as FollowUp['communicationMethod'] })}>
                  <option>Email</option><option>Phone</option><option>LinkedIn</option><option>Meeting</option><option>Other</option>
                </select></label>
                <label className="form-wide"><span>Notes</span><textarea rows={4} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></label>
              </div>
              <footer className="modal-footer">
                <button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button>
                <button className="primary-button" type="button" onClick={() => void save()}><CalendarDays size={16} /> Schedule</button>
              </footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
