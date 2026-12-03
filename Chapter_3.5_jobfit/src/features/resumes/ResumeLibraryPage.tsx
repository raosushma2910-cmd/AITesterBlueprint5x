import { Archive, Download, Plus, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { JobApplication, Resume } from '../../database/schema'
import { getApplications } from '../../services/applicationService'
import { getInterviews } from '../../services/interviewService'
import { createResume, deleteResume, getResumeEffectiveness, getResumes, updateResume } from '../../services/resumeService'
import { getAllRecords } from '../../database/repositories'

const categories: Resume['category'][] = ['Senior QA', 'QA Lead', 'SDET', 'Automation Testing', 'AI Testing', 'Other']

export function ResumeLibraryPage() {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [interviews, setInterviews] = useState<{ applicationId: string }[]>([])
  const [offers, setOffers] = useState<{ applicationId: string }[]>([])
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Resume['category']>('Senior QA')
  const [skills, setSkills] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File>()

  async function load() {
    setResumes(await getResumes())
    setApplications(await getApplications(true))
    setInterviews(await getInterviews())
  }

  useEffect(() => {
    let active = true
    Promise.all([getResumes(), getApplications(true), getInterviews(), getAllRecords('offers')]).then(([resumeRecords, applicationRecords, interviewRecords, offerRecords]) => {
      if (active) {
        setResumes(resumeRecords)
        setApplications(applicationRecords)
        setInterviews(interviewRecords)
        setOffers(offerRecords)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const effectiveness = useMemo(
    () => getResumeEffectiveness(resumes.filter((resume) => !resume.archived), applications, interviews, offers),
    [resumes, applications, interviews, offers],
  )

  async function save() {
    if (!name.trim()) return
    await createResume({
      name: name.trim(),
      version: resumes.filter((resume) => resume.name === name.trim()).length + 1,
      category,
      description: description || undefined,
      skills: skills.split(',').map((skill) => skill.trim()).filter(Boolean),
      fileName: file?.name,
      mimeType: file?.type,
      size: file?.size,
      blob: file,
      archived: false,
    })
    setName('')
    setCategory('Senior QA')
    setSkills('')
    setDescription('')
    setFile(undefined)
    setOpen(false)
    await load()
  }

  async function toggleArchive(resume: Resume) {
    await updateResume({ ...resume, archived: !resume.archived })
    await load()
  }

  function download(resume: Resume) {
    if (!resume.blob) return
    const url = URL.createObjectURL(resume.blob)
    const link = document.createElement('a')
    link.href = url
    link.download = resume.fileName || resume.name
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="resume-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Document library</p><h1>Resume Library</h1></div>
        <button className="primary-button" type="button" onClick={() => setOpen(true)}><Plus size={17} /> Add resume</button>
      </header>

      <div className="resume-grid">
        {resumes.map((resume) => (
          <article className="resume-card" key={resume.id}>
            <header>
              <div className="resume-icon"><Upload size={20} /></div>
              <div><b>{resume.name}</b><span>Version {resume.version} • {resume.category || 'Other'}</span></div>
            </header>
            {resume.description && <p>{resume.description}</p>}
            {resume.skills.length > 0 && <div className="tag-list">{resume.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}
            <footer>
              {resume.blob && <button type="button" onClick={() => download(resume)}><Download size={14} /> Download</button>}
              <button type="button" onClick={() => void toggleArchive(resume)}><Archive size={14} /> {resume.archived ? 'Restore' : 'Archive'}</button>
              {resume.archived && <button type="button" onClick={() => {
                if (window.confirm(`Permanently delete ${resume.name}?`)) void deleteResume(resume.id).then(() => load())
              }}><Trash2 size={14} /> Delete</button>}
            </footer>
          </article>
        ))}
        {resumes.length === 0 && <div className="table-empty interview-empty">No resumes uploaded.</div>}
      </div>

      <section className="details-card resume-effectiveness">
        <h2>Resume effectiveness</h2>
        {effectiveness.length > 0 ? (
          <div className="application-table-wrap">
            <table className="application-table">
              <thead><tr><th>Resume</th><th>Applications</th><th>Interviews</th><th>Offers</th></tr></thead>
              <tbody>{effectiveness.map((item) => <tr key={item.resume.id}><td>{item.resume.name}</td><td>{item.applications}</td><td>{item.interviews}</td><td>{item.offers}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <p className="muted-copy">No active resume data to report.</p>}
      </section>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="resume-title">
            <header className="modal-header"><div><p className="feature-kicker">Resume version</p><h2 id="resume-title">Add resume</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}>×</button></header>
            <div className="job-form">
              <div className="form-grid">
                <label><span>Resume name *</span><input value={name} onChange={(event) => setName(event.target.value)} /></label>
                <label><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value as Resume['category'])}>{categories.map((item) => item && <option key={item}>{item}</option>)}</select></label>
                <label className="form-wide"><span>Skills covered</span><input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="Selenium, Playwright, API testing" /></label>
                <label className="form-wide"><span>Description</span><textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
                <label className="form-wide"><span>Resume file</span><input type="file" accept=".pdf,.doc,.docx" onChange={(event) => setFile(event.target.files?.[0])} /></label>
              </div>
              <footer className="modal-footer"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="button" onClick={() => void save()}>Save resume</button></footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
