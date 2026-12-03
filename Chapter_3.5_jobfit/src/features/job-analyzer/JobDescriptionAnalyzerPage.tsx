import { Search, Save } from 'lucide-react'
import { useMemo, useState } from 'react'
import { compareProfileSkills, extractJobDescription } from '../../services/jobDescriptionService'

export function JobDescriptionAnalyzerPage() {
  const [description, setDescription] = useState('')
  const [profileSkills, setProfileSkills] = useState('')
  const [analysis, setAnalysis] = useState<ReturnType<typeof extractJobDescription>>()

  const comparison = useMemo(() => {
    if (!analysis) return { matching: [], missing: [], partial: [] }
    const profile = profileSkills.split(',').map((skill) => skill.trim()).filter(Boolean)
    return compareProfileSkills(analysis.skills, profile)
  }, [analysis, profileSkills])

  function analyze() {
    setAnalysis(extractJobDescription(description))
  }

  function saveToLocalDraft() {
    localStorage.setItem('career-pilot-job-description-draft', description)
  }

  return (
    <section className="analyzer-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Local analysis</p><h1>Job Description Analyzer</h1></div>
        <button className="secondary-button" type="button" onClick={saveToLocalDraft}><Save size={16} /> Save draft locally</button>
      </header>

      <div className="analyzer-layout">
        <section className="details-card analyzer-input">
          <h2>Job description</h2>
          <textarea
            rows={16}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Paste a complete job description. Analysis remains entirely in this browser."
          />
          <label className="profile-skills"><span>Your profile skills</span><input value={profileSkills} onChange={(event) => setProfileSkills(event.target.value)} placeholder="Playwright, JavaScript, Selenium, API Testing" /></label>
          <button className="primary-button" type="button" onClick={analyze}><Search size={16} /> Analyze locally</button>
        </section>

        <section className="details-card analyzer-results">
          <h2>Structured analysis</h2>
          {analysis ? (
            <>
              <dl className="analyzer-summary">
                {analysis.title && <div><dt>Probable role</dt><dd>{analysis.title}</dd></div>}
                {analysis.location && <div><dt>Location</dt><dd>{analysis.location}</dd></div>}
                {analysis.experience && <div><dt>Experience</dt><dd>{analysis.experience}</dd></div>}
                {analysis.salary && <div><dt>Salary mention</dt><dd>{analysis.salary}</dd></div>}
              </dl>
              <div className="skill-result-grid">
                <article><b>Matching skills</b>{comparison.matching.map((skill) => <span key={skill}>{skill}</span>)}{comparison.matching.length === 0 && <p>No matching skills detected.</p>}</article>
                <article><b>Missing skills</b>{comparison.missing.map((skill) => <span key={skill}>{skill}</span>)}{comparison.missing.length === 0 && <p>No missing skills detected.</p>}</article>
                <article><b>Partial matches</b>{comparison.partial.map((skill) => <span key={skill}>{skill}</span>)}{comparison.partial.length === 0 && <p>No partial matches detected.</p>}</article>
              </div>
              {analysis.skills.length > 0 && <div className="detected-skills"><b>Detected required skills</b><div className="tag-list">{analysis.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div>}
              {analysis.education.length > 0 && <div className="detected-skills"><b>Education mentions</b><div className="tag-list">{analysis.education.map((item) => <span key={item}>{item}</span>)}</div></div>}
            </>
          ) : <p className="muted-copy">Paste a job description and run the local analysis.</p>}
        </section>
      </div>
    </section>
  )
}
