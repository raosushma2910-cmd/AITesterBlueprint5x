import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { ApplicationStatus, JobApplication } from '../../database/schema'

const jobSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  jobTitle: z.string().min(1, 'Job title is required'),
  status: z.enum(['Wishlist', 'Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected']),
  applicationDate: z.string().optional(),
  location: z.string().optional(),
  workMode: z.enum(['Remote', 'Hybrid', 'On-site']).optional(),
  employmentType: z.string().optional(),
  jobUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  companyUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  salaryRange: z.string().optional(),
  currency: z.string().optional(),
  priority: z.enum(['High', 'Medium', 'Low']),
  tags: z.string().optional(),
  notes: z.string().optional(),
  jobDescription: z.string().optional(),
})

type JobFormValues = z.infer<typeof jobSchema>

type JobFormModalProps = {
  open: boolean
  application?: JobApplication
  onClose: () => void
  onSave: (values: JobFormValues) => void
}

export function JobFormModal({ open, application, onClose, onSave }: JobFormModalProps) {
  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      companyName: '',
      jobTitle: '',
      status: 'Wishlist',
      priority: 'Medium',
      tags: '',
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset(application ? {
      companyName: application.companyName,
      jobTitle: application.jobTitle,
      status: application.status,
      applicationDate: application.applicationDate,
      location: application.location,
      workMode: application.workMode,
      employmentType: application.employmentType,
      jobUrl: application.jobUrl,
      companyUrl: application.companyUrl,
      salaryRange: application.salaryRange,
      currency: application.currency,
      priority: application.priority,
      tags: application.tags.join(', '),
      notes: application.notes,
      jobDescription: application.jobDescription,
    } : {
      companyName: '',
      jobTitle: '',
      status: 'Wishlist',
      priority: 'Medium',
      tags: '',
    })
  }, [application, form, open])

  if (!open) return null

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="job-form-title">
        <header className="modal-header">
          <div>
            <p className="feature-kicker">{application ? 'Edit opportunity' : 'New opportunity'}</p>
            <h2 id="job-form-title">{application ? 'Edit job application' : 'Add job application'}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </header>
        <form className="job-form" onSubmit={form.handleSubmit(onSave)}>
          <div className="form-grid">
            <label><span>Company name *</span><input {...form.register('companyName')} /></label>
            <label><span>Job title *</span><input {...form.register('jobTitle')} /></label>
            <label>
              <span>Status</span>
              <select {...form.register('status')}>
                {(['Wishlist', 'Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected'] as ApplicationStatus[]).map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label><span>Application date</span><input type="date" {...form.register('applicationDate')} /></label>
            <label><span>Location</span><input {...form.register('location')} /></label>
            <label>
              <span>Work mode</span>
              <select {...form.register('workMode')}>
                <option>Remote</option><option>Hybrid</option><option>On-site</option>
              </select>
            </label>
            <label><span>Employment type</span><input {...form.register('employmentType')} /></label>
            <label>
              <span>Priority</span>
              <select {...form.register('priority')}><option>High</option><option>Medium</option><option>Low</option></select>
            </label>
            <label><span>Job URL</span><input type="url" {...form.register('jobUrl')} /></label>
            <label><span>Company URL</span><input type="url" {...form.register('companyUrl')} /></label>
            <label><span>Salary range</span><input {...form.register('salaryRange')} /></label>
            <label><span>Currency</span><input {...form.register('currency')} /></label>
            <label className="form-wide"><span>Tags</span><input placeholder="QA, SDET, Remote" {...form.register('tags')} /></label>
            <label className="form-wide"><span>Notes</span><textarea rows={3} {...form.register('notes')} /></label>
            <label className="form-wide"><span>Job description</span><textarea rows={5} {...form.register('jobDescription')} /></label>
          </div>
          <div className="form-errors" aria-live="polite">
            {Object.values(form.formState.errors).map((error) => error?.message ? <p key={String(error.message)}>{String(error.message)}</p> : null)}
          </div>
          <footer className="modal-footer">
            <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit">{application ? 'Save changes' : 'Add application'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}
