import { DndContext, DragOverlay, type DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core'
import { Archive, Columns3, LayoutList, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { ApplicationStatus, JobApplication } from '../../database/schema'
import {
  APPLICATION_STATUSES,
  createApplication,
  getApplications,
  setApplicationArchived,
  transitionApplication,
  updateApplication,
} from '../../services/applicationService'
import { JobFormModal } from './JobFormModal'

type JobFormValues = {
  companyName: string
  jobTitle: string
  status: ApplicationStatus
  applicationDate?: string
  location?: string
  workMode?: 'Remote' | 'Hybrid' | 'On-site'
  employmentType?: string
  jobUrl?: string
  companyUrl?: string
  salaryRange?: string
  currency?: string
  priority: 'High' | 'Medium' | 'Low'
  tags?: string
  notes?: string
  jobDescription?: string
}

function KanbanCard({ application, onOpen }: { application: JobApplication; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: application.id })
  return (
    <article
      ref={setNodeRef}
      className={`kanban-card ${isDragging ? 'is-dragging' : ''}`}
      {...listeners}
      {...attributes}
    >
      <button type="button" className="card-open" onClick={onOpen}>
        <span className={`priority-dot priority-${application.priority.toLowerCase()}`} />
        <strong>{application.jobTitle}</strong>
        <span>{application.companyName}</span>
        {application.location && <small>{application.location}</small>}
      </button>
    </article>
  )
}

function KanbanColumn({
  status,
  applications,
  onOpen,
}: {
  status: ApplicationStatus
  applications: JobApplication[]
  onOpen: (application: JobApplication) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <section ref={setNodeRef} className={`kanban-column ${isOver ? 'is-over' : ''}`}>
      <header>
        <span>{status}</span>
        <b>{applications.length}</b>
      </header>
      <div className="kanban-list">
        {applications.map((application) => (
          <KanbanCard key={application.id} application={application} onOpen={() => onOpen(application)} />
        ))}
        {applications.length === 0 && <p className="column-empty">Drop a job here</p>}
      </div>
    </section>
  )
}

export function PipelinePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All')
  const [view, setView] = useState<'kanban' | 'table'>('kanban')
  const [showArchived, setShowArchived] = useState(false)
  const [modalOpen, setModalOpen] = useState(
    () => Boolean((location.state as { quickAdd?: boolean } | null)?.quickAdd),
  )
  const [editing, setEditing] = useState<JobApplication | undefined>()

  async function load() {
    setLoading(true)
    setApplications(await getApplications(showArchived))
    setLoading(false)
  }

  useEffect(() => {
    let active = true
    getApplications(showArchived).then((records) => {
      if (active) {
        setApplications(records)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [showArchived])

  useEffect(() => {
    const openQuickAdd = () => {
      setEditing(undefined)
      setModalOpen(true)
    }
    window.addEventListener('career-pilot:quick-add', openQuickAdd)
    return () => window.removeEventListener('career-pilot:quick-add', openQuickAdd)
  }, [])


  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return applications.filter((application) => {
      const matchesTerm = !term || [application.companyName, application.jobTitle, application.location, application.notes]
        .some((value) => value?.toLowerCase().includes(term))
      const matchesStatus = statusFilter === 'All' || application.status === statusFilter
      const matchesArchive = showArchived || !application.archived
      return matchesTerm && matchesStatus && matchesArchive
    })
  }, [applications, search, statusFilter, showArchived])

  async function save(values: JobFormValues) {
    const normalized = {
      ...values,
      tags: values.tags ? values.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : [],
      jobUrl: values.jobUrl || undefined,
      companyUrl: values.companyUrl || undefined,
      archived: editing?.archived ?? false,
    }

    if (editing) {
      await updateApplication({ ...editing, ...normalized })
    } else {
      await createApplication({
        ...normalized,
        tags: normalized.tags,
      })
    }
    setModalOpen(false)
    setEditing(undefined)
    await load()
  }

  async function handleDragEnd(event: DragEndEvent) {
    const application = applications.find((item) => item.id === String(event.active.id))
    if (!application || !APPLICATION_STATUSES.includes(event.over?.id as ApplicationStatus)) return
    const nextStatus = event.over?.id as ApplicationStatus
    await transitionApplication(application, nextStatus)
    await load()
  }

  async function toggleArchive(application: JobApplication) {
    await setApplicationArchived(application, !application.archived)
    await load()
  }

  return (
    <section className="pipeline-page">
      <header className="feature-heading pipeline-heading">
        <div>
          <p className="feature-kicker">Career pipeline</p>
          <h1>Job Applications</h1>
        </div>
        <button
          className="primary-button"
          type="button"
          onClick={() => { setEditing(undefined); setModalOpen(true) }}
        >
          <Plus size={17} /> Add job
        </button>
      </header>

      <div className="pipeline-toolbar">
        <label className="toolbar-search">
          <Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or role" />
        </label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ApplicationStatus | 'All')}>
          <option>All</option>
          {APPLICATION_STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
        <button className={`archive-toggle ${showArchived ? 'is-active' : ''}`} type="button" onClick={() => setShowArchived((current) => !current)}>
          <Archive size={16} /> {showArchived ? 'Hide archived' : 'Show archived'}
        </button>
        <div className="view-toggle" aria-label="View type">
          <button type="button" className={view === 'kanban' ? 'is-active' : ''} aria-label="Kanban view" onClick={() => setView('kanban')}><Columns3 size={16} /></button>
          <button type="button" className={view === 'table' ? 'is-active' : ''} aria-label="Table view" onClick={() => setView('table')}><LayoutList size={16} /></button>
        </div>
      </div>

      {loading ? (
        <div className="pipeline-loading">Loading applications...</div>
      ) : view === 'kanban' ? (
        <DndContext onDragEnd={handleDragEnd}>
          <div className="kanban-board">
            {APPLICATION_STATUSES.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                applications={filtered.filter((application) => application.status === status)}
                onOpen={(application) => navigate(`/pipeline/${application.id}`)}
              />
            ))}
          </div>
          <DragOverlay />
        </DndContext>
      ) : (
        <div className="application-table-wrap">
          <table className="application-table">
            <thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Priority</th><th>Location</th><th>Updated</th><th /></tr></thead>
            <tbody>
              {filtered.map((application) => (
                <tr key={application.id}>
                  <td><button type="button" className="table-link" onClick={() => navigate(`/pipeline/${application.id}`)}>{application.companyName}</button></td>
                  <td>{application.jobTitle}</td>
                  <td><span className="status-chip">{application.status}</span></td>
                  <td>{application.priority}</td>
                  <td>{application.location || '-'}</td>
                  <td>{new Date(application.updatedAt).toLocaleDateString()}</td>
                  <td>
                    <button className="row-action" type="button" onClick={() => toggleArchive(application)}>{application.archived ? 'Restore' : 'Archive'}</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="table-empty">No applications match this view.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <JobFormModal
        open={modalOpen}
        application={editing}
        onClose={() => { setModalOpen(false); setEditing(undefined) }}
        onSave={(values) => void save(values)}
      />
    </section>
  )
}
