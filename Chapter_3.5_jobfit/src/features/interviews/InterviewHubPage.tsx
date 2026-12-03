import { CalendarDays, Plus, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Interview, JobApplication } from '../../database/schema'
import { getApplications } from '../../services/applicationService'
import { createInterview, getInterviews, getUpcomingInterviews, updateInterview } from '../../services/interviewService'

type InterviewDraft = {
  applicationId: string
  roundNumber: number
  roundType: Interview['roundType']
  interviewDate: string
  startTime: string
  endTime: string
  interviewerName: string
  meetingUrl: string
  format: Interview['format']
  location: string
  preparationNotes: string
  topics: string
  questionsAsked: string
  answers: string
  feedback: string
  result: Interview['result']
  nextRound: string
}

const roundTypes: Interview['roundType'][] = [
  'HR screening', 'Technical', 'Coding', 'Automation testing', 'Manual testing',
  'System design', 'Managerial', 'Client round', 'Final HR', 'Other',
]

const results: Interview['result'][] = [
  'Scheduled', 'Completed', 'Passed', 'Failed', 'Rescheduled', 'Cancelled', 'Pending feedback',
]

function blankDraft(): InterviewDraft {
  return {
    applicationId: '',
    roundNumber: 1,
    roundType: 'Technical',
    interviewDate: '',
    startTime: '',
    endTime: '',
    interviewerName: '',
    meetingUrl: '',
    format: 'Remote',
    location: '',
    preparationNotes: '',
    topics: '',
    questionsAsked: '',
    answers: '',
    feedback: '',
    result: 'Scheduled',
    nextRound: '',
  }
}

export function InterviewHubPage() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [draft, setDraft] = useState<InterviewDraft>(blankDraft())
  const [open, setOpen] = useState(false)

  async function load() {
    setApplications(await getApplications())
    setInterviews(await getInterviews())
  }

  useEffect(() => {
    let active = true
    Promise.all([getApplications(), getInterviews()]).then(([applicationRecords, interviewRecords]) => {
      if (active) {
        setApplications(applicationRecords)
        setInterviews(interviewRecords)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const scheduled = useMemo(
    () => getUpcomingInterviews(interviews),
    [interviews],
  )

  async function save() {
    if (!draft.applicationId) return
    await createInterview({
      applicationId: draft.applicationId,
      roundNumber: draft.roundNumber,
      roundType: draft.roundType,
      interviewDate: draft.interviewDate || undefined,
      startTime: draft.startTime || undefined,
      endTime: draft.endTime || undefined,
      interviewerName: draft.interviewerName || undefined,
      meetingUrl: draft.meetingUrl || undefined,
      format: draft.format,
      location: draft.location || undefined,
      preparationNotes: draft.preparationNotes || undefined,
      topics: draft.topics.split(',').map((topic) => topic.trim()).filter(Boolean),
      questionsAsked: draft.questionsAsked || undefined,
      answers: draft.answers || undefined,
      feedback: draft.feedback || undefined,
      result: draft.result,
      nextRound: draft.nextRound || undefined,
    })
    setOpen(false)
    setDraft(blankDraft())
    await load()
  }

  async function changeResult(interview: Interview, result: Interview['result']) {
    await updateInterview({ ...interview, result })
    await load()
  }

  return (
    <section className="interview-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Interview preparation</p><h1>Interview Hub</h1></div>
        <button className="primary-button" type="button" onClick={() => setOpen(true)}><Plus size={17} /> Schedule round</button>
      </header>

      <section className="details-card schedule-card">
        <h2><CalendarDays size={17} /> Upcoming interview schedule</h2>
        {scheduled.length > 0 ? (
          <div className="schedule-list">
            {scheduled.map((interview) => {
              const application = applications.find((item) => item.id === interview.applicationId)
              return (
                <article className="schedule-item" key={interview.id}>
                  <time>{interview.interviewDate ? new Date(`${interview.interviewDate}T${interview.startTime || '09:00'}`).toLocaleString() : 'Date not set'}</time>
                  <div><b>Round {interview.roundNumber}: {interview.roundType}</b><p>{application?.companyName} — {application?.jobTitle}</p></div>
                  <span className="status-chip">{interview.result}</span>
                </article>
              )
            })}
          </div>
        ) : <p className="muted-copy">No scheduled interviews.</p>}
      </section>

      <section className="interview-list-section">
        <h2>Interview rounds</h2>
        <div className="interview-grid">
          {interviews.map((interview) => {
            const application = applications.find((item) => item.id === interview.applicationId)
            return (
              <article className="interview-card" key={interview.id}>
                <header>
                  <div><span>Round {interview.roundNumber}</span><b>{interview.roundType}</b></div>
                  <select value={interview.result} onChange={(event) => void changeResult(interview, event.target.value as Interview['result'])}>
                    {results.map((result) => <option key={result}>{result}</option>)}
                  </select>
                </header>
                <p className="interview-company">{application?.companyName} — {application?.jobTitle}</p>
                {interview.interviewDate && <time>{interview.interviewDate} {interview.startTime}</time>}
                {interview.interviewerName && <p>Interviewer: {interview.interviewerName}</p>}
                {interview.preparationNotes && <div className="interview-note"><b>Preparation</b><p>{interview.preparationNotes}</p></div>}
                {interview.questionsAsked && <div className="interview-note"><b>Questions asked</b><p>{interview.questionsAsked}</p></div>}
                {interview.answers && <div className="interview-note"><b>Your answers</b><p>{interview.answers}</p></div>}
                {interview.feedback && <div className="interview-note"><b>Feedback</b><p>{interview.feedback}</p></div>}
                {interview.topics.length > 0 && <div className="tag-list">{interview.topics.map((topic) => <span key={topic}>{topic}</span>)}</div>}
              </article>
            )
          })}
          {interviews.length === 0 && <div className="table-empty interview-empty">No interview rounds recorded.</div>}
        </div>
      </section>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="interview-title">
            <header className="modal-header">
              <div><p className="feature-kicker">Interview round</p><h2 id="interview-title">Schedule interview</h2></div>
              <button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
            </header>
            <div className="job-form">
              <div className="form-grid">
                <label className="form-wide"><span>Application *</span><select value={draft.applicationId} onChange={(event) => setDraft({ ...draft, applicationId: event.target.value })}>
                  <option value="">Select an application</option>
                  {applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}
                </select></label>
                <label><span>Round number</span><input type="number" min="1" value={draft.roundNumber} onChange={(event) => setDraft({ ...draft, roundNumber: Number(event.target.value) })} /></label>
                <label><span>Round type</span><select value={draft.roundType} onChange={(event) => setDraft({ ...draft, roundType: event.target.value as Interview['roundType'] })}>
                  {roundTypes.map((roundType) => <option key={roundType}>{roundType}</option>)}
                </select></label>
                <label><span>Interview date</span><input type="date" value={draft.interviewDate} onChange={(event) => setDraft({ ...draft, interviewDate: event.target.value })} /></label>
                <label><span>Start time</span><input type="time" value={draft.startTime} onChange={(event) => setDraft({ ...draft, startTime: event.target.value })} /></label>
                <label><span>End time</span><input type="time" value={draft.endTime} onChange={(event) => setDraft({ ...draft, endTime: event.target.value })} /></label>
                <label><span>Interviewer</span><input value={draft.interviewerName} onChange={(event) => setDraft({ ...draft, interviewerName: event.target.value })} /></label>
                <label><span>Meeting URL</span><input type="url" value={draft.meetingUrl} onChange={(event) => setDraft({ ...draft, meetingUrl: event.target.value })} /></label>
                <label><span>Format</span><select value={draft.format} onChange={(event) => setDraft({ ...draft, format: event.target.value as Interview['format'] })}>
                  <option>Remote</option><option>Phone</option><option>On-site</option>
                </select></label>
                <label><span>Location</span><input value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} /></label>
                <label className="form-wide"><span>Topics</span><input placeholder="System design, Playwright, SQL" value={draft.topics} onChange={(event) => setDraft({ ...draft, topics: event.target.value })} /></label>
                <label className="form-wide"><span>Preparation notes</span><textarea rows={3} value={draft.preparationNotes} onChange={(event) => setDraft({ ...draft, preparationNotes: event.target.value })} /></label>
                <label className="form-wide"><span>Questions asked</span><textarea rows={3} value={draft.questionsAsked} onChange={(event) => setDraft({ ...draft, questionsAsked: event.target.value })} /></label>
                <label className="form-wide"><span>Your answers and notes</span><textarea rows={3} value={draft.answers} onChange={(event) => setDraft({ ...draft, answers: event.target.value })} /></label>
                <label className="form-wide"><span>Feedback</span><textarea rows={3} value={draft.feedback} onChange={(event) => setDraft({ ...draft, feedback: event.target.value })} /></label>
                <label><span>Result</span><select value={draft.result} onChange={(event) => setDraft({ ...draft, result: event.target.value as Interview['result'] })}>
                  {results.map((result) => <option key={result}>{result}</option>)}
                </select></label>
                <label><span>Next round</span><input value={draft.nextRound} onChange={(event) => setDraft({ ...draft, nextRound: event.target.value })} /></label>
              </div>
              <footer className="modal-footer">
                <button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button>
                <button className="primary-button" type="button" onClick={() => void save()}>Save interview</button>
              </footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
