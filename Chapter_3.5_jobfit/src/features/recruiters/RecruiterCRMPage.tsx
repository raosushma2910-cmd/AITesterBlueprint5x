import { Mail, Plus, Phone, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Recruiter, RecruiterCommunication } from '../../database/schema'
import { getApplications } from '../../services/applicationService'
import {
  createRecruiter,
  createRecruiterCommunication,
  getRecruiterCommunications,
  getRecruiters,
  updateRecruiter,
} from '../../services/recruiterService'

type RecruiterDraft = {
  name: string
  companyName: string
  designation: string
  email: string
  phone: string
  linkedInUrl: string
  contactSource: string
  referralContact: string
  notes: string
  applicationId: string
  nextContactDate: string
}

const blankRecruiter = (): RecruiterDraft => ({
  name: '',
  companyName: '',
  designation: '',
  email: '',
  phone: '',
  linkedInUrl: '',
  contactSource: '',
  referralContact: '',
  notes: '',
  applicationId: '',
  nextContactDate: '',
})

export function RecruiterCRMPage() {
  const [recruiters, setRecruiters] = useState<Recruiter[]>([])
  const [communications, setCommunications] = useState<RecruiterCommunication[]>([])
  const [applications, setApplications] = useState<Awaited<ReturnType<typeof getApplications>>>([])
  const [recruiterOpen, setRecruiterOpen] = useState(false)
  const [communicationRecruiter, setCommunicationRecruiter] = useState<Recruiter>()
  const [draft, setDraft] = useState<RecruiterDraft>(blankRecruiter())
  const [communicationDate, setCommunicationDate] = useState(new Date().toISOString().slice(0, 10))
  const [communicationMethod, setCommunicationMethod] = useState<RecruiterCommunication['method']>('Email')
  const [communicationNotes, setCommunicationNotes] = useState('')
  const [communicationResponse, setCommunicationResponse] = useState('')
  const [nextContactDate, setNextContactDate] = useState('')

  async function load() {
    setRecruiters(await getRecruiters())
    setCommunications(await getRecruiterCommunications())
    setApplications(await getApplications())
  }

  useEffect(() => {
    let active = true
    Promise.all([getRecruiters(), getRecruiterCommunications(), getApplications()]).then(([recruiterRecords, communicationRecords, applicationRecords]) => {
      if (active) {
        setRecruiters(recruiterRecords)
        setCommunications(communicationRecords)
        setApplications(applicationRecords)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const sortedRecruiters = useMemo(
    () => [...recruiters].sort((a, b) => (b.lastContactDate || b.updatedAt).localeCompare(a.lastContactDate || a.updatedAt)),
    [recruiters],
  )

  async function saveRecruiter() {
    if (!draft.name.trim()) return
    await createRecruiter({
      name: draft.name.trim(),
      companyName: draft.companyName || undefined,
      designation: draft.designation || undefined,
      email: draft.email || undefined,
      phone: draft.phone || undefined,
      linkedInUrl: draft.linkedInUrl || undefined,
      contactSource: draft.contactSource || undefined,
      referralContact: draft.referralContact || undefined,
      notes: draft.notes || undefined,
      applicationIds: draft.applicationId ? [draft.applicationId] : [],
      nextContactDate: draft.nextContactDate || undefined,
    })
    setRecruiterOpen(false)
    setDraft(blankRecruiter())
    await load()
  }

  async function saveCommunication() {
    if (!communicationRecruiter) return
    await createRecruiterCommunication({
      recruiterId: communicationRecruiter.id,
      applicationId: draft.applicationId || undefined,
      contactDate: communicationDate,
      method: communicationMethod,
      notes: communicationNotes || undefined,
      response: communicationResponse || undefined,
      nextContactDate: nextContactDate || undefined,
    })
    setCommunicationRecruiter(undefined)
    setCommunicationNotes('')
    setCommunicationResponse('')
    setNextContactDate('')
    setDraft(blankRecruiter())
    await load()
  }

  async function clearNextContact(recruiter: Recruiter) {
    await updateRecruiter({ ...recruiter, nextContactDate: undefined })
    await load()
  }

  return (
    <section className="recruiter-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">People network</p><h1>Recruiter CRM</h1></div>
        <button className="primary-button" type="button" onClick={() => setRecruiterOpen(true)}><Plus size={17} /> Add recruiter</button>
      </header>

      <div className="recruiter-grid">
        {sortedRecruiters.map((recruiter) => {
          const history = communications
            .filter((communication) => communication.recruiterId === recruiter.id)
            .sort((a, b) => b.contactDate.localeCompare(a.contactDate))
          return (
            <article className="recruiter-card" key={recruiter.id}>
              <header>
                <div className="recruiter-avatar">{recruiter.name.slice(0, 2).toUpperCase()}</div>
                <div><b>{recruiter.name}</b><span>{recruiter.designation || 'Recruiter'}{recruiter.companyName ? ` • ${recruiter.companyName}` : ''}</span></div>
              </header>
              <div className="recruiter-meta">
                {recruiter.email && <a href={`mailto:${recruiter.email}`}><Mail size={14} /> {recruiter.email}</a>}
                {recruiter.phone && <a href={`tel:${recruiter.phone}`}><Phone size={14} /> {recruiter.phone}</a>}
                {recruiter.linkedInUrl && <a href={recruiter.linkedInUrl} target="_blank" rel="noreferrer">LinkedIn profile</a>}
              </div>
              {recruiter.notes && <p className="recruiter-notes">{recruiter.notes}</p>}
              <div className="recruiter-dates">
                <span>Last contact: {recruiter.lastContactDate ? new Date(recruiter.lastContactDate).toLocaleDateString() : 'No record'}</span>
                {recruiter.nextContactDate && (
                  <button type="button" title="Clear next-contact date" onClick={() => void clearNextContact(recruiter)}>
                    Next: {new Date(recruiter.nextContactDate).toLocaleDateString()} ×
                  </button>
                )}
              </div>
              <button className="secondary-button recruiter-action" type="button" onClick={() => setCommunicationRecruiter(recruiter)}>Record communication</button>
              {history.length > 0 && (
                <div className="communication-history">
                  <b>Communication history</b>
                  {history.slice(0, 3).map((item) => (
                    <div key={item.id}>
                      <span>{new Date(item.contactDate).toLocaleDateString()} • {item.method}</span>
                      {item.notes && <p>{item.notes}</p>}
                      {item.response && <p>Response: {item.response}</p>}
                    </div>
                  ))}
                </div>
              )}
            </article>
          )
        })}
        {recruiters.length === 0 && <div className="table-empty interview-empty">No recruiters recorded.</div>}
      </div>

      {recruiterOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setRecruiterOpen(false)}>
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="recruiter-title">
            <header className="modal-header"><div><p className="feature-kicker">Recruiter profile</p><h2 id="recruiter-title">Add recruiter</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setRecruiterOpen(false)}><X size={18} /></button></header>
            <div className="job-form">
              <div className="form-grid">
                <label><span>Name *</span><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
                <label><span>Company</span><input value={draft.companyName} onChange={(event) => setDraft({ ...draft, companyName: event.target.value })} /></label>
                <label><span>Designation</span><input value={draft.designation} onChange={(event) => setDraft({ ...draft, designation: event.target.value })} /></label>
                <label><span>Contact source</span><input value={draft.contactSource} onChange={(event) => setDraft({ ...draft, contactSource: event.target.value })} /></label>
                <label><span>Email</span><input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /></label>
                <label><span>Phone</span><input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></label>
                <label className="form-wide"><span>LinkedIn profile</span><input type="url" value={draft.linkedInUrl} onChange={(event) => setDraft({ ...draft, linkedInUrl: event.target.value })} /></label>
                <label><span>Referral contact</span><input value={draft.referralContact} onChange={(event) => setDraft({ ...draft, referralContact: event.target.value })} /></label>
                <label><span>Next contact date</span><input type="date" value={draft.nextContactDate} onChange={(event) => setDraft({ ...draft, nextContactDate: event.target.value })} /></label>
                <label className="form-wide"><span>Associate application</span><select value={draft.applicationId} onChange={(event) => setDraft({ ...draft, applicationId: event.target.value })}><option value="">No association</option>{applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}</select></label>
                <label className="form-wide"><span>Notes</span><textarea rows={3} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></label>
              </div>
              <footer className="modal-footer"><button className="secondary-button" type="button" onClick={() => setRecruiterOpen(false)}>Cancel</button><button className="primary-button" type="button" onClick={() => void saveRecruiter()}>Save recruiter</button></footer>
            </div>
          </section>
        </div>
      )}

      {communicationRecruiter && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setCommunicationRecruiter(undefined)}>
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="communication-title">
            <header className="modal-header"><div><p className="feature-kicker">Communication</p><h2 id="communication-title">{communicationRecruiter.name}</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setCommunicationRecruiter(undefined)}><X size={18} /></button></header>
            <div className="job-form">
              <div className="form-grid">
                <label><span>Contact date</span><input type="date" value={communicationDate} onChange={(event) => setCommunicationDate(event.target.value)} /></label>
                <label><span>Method</span><select value={communicationMethod} onChange={(event) => setCommunicationMethod(event.target.value as RecruiterCommunication['method'])}><option>Email</option><option>Phone</option><option>LinkedIn</option><option>Meeting</option><option>Other</option></select></label>
                <label className="form-wide"><span>Application</span><select value={draft.applicationId} onChange={(event) => setDraft({ ...draft, applicationId: event.target.value })}><option value="">No association</option>{applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}</select></label>
                <label className="form-wide"><span>Conversation notes</span><textarea rows={3} value={communicationNotes} onChange={(event) => setCommunicationNotes(event.target.value)} /></label>
                <label className="form-wide"><span>Response</span><textarea rows={3} value={communicationResponse} onChange={(event) => setCommunicationResponse(event.target.value)} /></label>
                <label><span>Next contact date</span><input type="date" value={nextContactDate} onChange={(event) => setNextContactDate(event.target.value)} /></label>
              </div>
              <footer className="modal-footer"><button className="secondary-button" type="button" onClick={() => setCommunicationRecruiter(undefined)}>Cancel</button><button className="primary-button" type="button" onClick={() => void saveCommunication()}>Save communication</button></footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
