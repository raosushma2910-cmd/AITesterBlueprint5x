import { Plus, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CareerPreparation } from '../../database/schema'
import {
  createCareerPreparationRecord,
  getCareerPreparationRecords,
  updateCareerPreparationRecord,
} from '../../services/careerPreparationService'

const categories: CareerPreparation['category'][] = [
  'Learning goal',
  'Skill checklist',
  'Interview preparation',
  'Company research',
  'Mock interview',
  'Career goal',
]

export function CareerPreparationPage() {
  const [records, setRecords] = useState<CareerPreparation[]>([])
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<CareerPreparation['category']>('Learning goal')
  const [roleCategory, setRoleCategory] = useState('')
  const [notes, setNotes] = useState('')
  const [progress, setProgress] = useState('0')

  async function load() {
    setRecords(await getCareerPreparationRecords())
  }

  useEffect(() => {
    let active = true
    getCareerPreparationRecords().then((recordList) => {
      if (active) setRecords(recordList)
    })
    return () => {
      active = false
    }
  }, [])

  async function save() {
    if (!title.trim()) return
    await createCareerPreparationRecord({
      title: title.trim(),
      category,
      roleCategory: roleCategory || undefined,
      notes: notes || undefined,
      progress: Number(progress),
      completed: Number(progress) === 100,
    })
    setTitle('')
    setCategory('Learning goal')
    setRoleCategory('')
    setNotes('')
    setProgress('0')
    setOpen(false)
    await load()
  }

  async function changeProgress(record: CareerPreparation, next: number) {
    await updateCareerPreparationRecord({
      ...record,
      progress: next,
      completed: next === 100,
    })
    await load()
  }

  async function toggleCompleted(record: CareerPreparation) {
    await changeProgress(record, record.completed ? 0 : 100)
  }

  return (
    <section className="career-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Career workspace</p><h1>Career Preparation</h1></div>
        <button className="primary-button" type="button" onClick={() => setOpen(true)}><Plus size={17} /> Add preparation item</button>
      </header>

      <div className="career-grid">
        {categories.map((itemCategory) => {
          const categoryRecords = records.filter((record) => record.category === itemCategory)
          return (
            <section className="career-column" key={itemCategory}>
              <header><span>{itemCategory}</span><b>{categoryRecords.length}</b></header>
              <div className="career-list">
                {categoryRecords.map((record) => (
                  <article className="career-card" key={record.id}>
                    <button className={`career-complete ${record.completed ? 'is-complete' : ''}`} type="button" aria-label={record.completed ? 'Mark incomplete' : 'Mark complete'} onClick={() => void toggleCompleted(record)}>
                      {record.completed && <Check size={13} />}
                    </button>
                    <div>
                      <b>{record.title}</b>
                      {record.roleCategory && <span>{record.roleCategory}</span>}
                      {record.notes && <p>{record.notes}</p>}
                      <div className="career-progress-row">
                        <input type="range" min="0" max="100" step="10" value={record.progress} onChange={(event) => void changeProgress(record, Number(event.target.value))} />
                        <span>{record.progress}%</span>
                      </div>
                    </div>
                  </article>
                ))}
                {categoryRecords.length === 0 && <p className="column-empty">Nothing added</p>}
              </div>
            </section>
          )
        })}
      </div>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="modal-panel small-modal" role="dialog" aria-modal="true" aria-labelledby="career-title">
            <header className="modal-header"><div><p className="feature-kicker">Preparation record</p><h2 id="career-title">Add item</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}>×</button></header>
            <div className="job-form">
              <div className="form-grid">
                <label className="form-wide"><span>Title *</span><input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
                <label><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value as CareerPreparation['category'])}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span>Role category</span><select value={roleCategory} onChange={(event) => setRoleCategory(event.target.value)}><option value="">General</option><option>Senior QA</option><option>QA Lead</option><option>SDET</option><option>Automation Architect</option><option>AI Testing</option></select></label>
                <label><span>Initial progress</span><input type="number" min="0" max="100" value={progress} onChange={(event) => setProgress(event.target.value)} /></label>
                <label className="form-wide"><span>Notes</span><textarea rows={5} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
              </div>
              <footer className="modal-footer"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="button" onClick={() => void save()}>Save item</button></footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
