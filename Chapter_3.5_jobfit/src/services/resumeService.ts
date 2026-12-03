import { deleteRecord, getAllRecords, putRecord } from '../database/repositories'
import type { JobApplication, Resume } from '../database/schema'

function createId() {
  return crypto.randomUUID()
}

export async function getResumes() {
  return getAllRecords('resumes')
}

export async function createResume(input: Omit<Resume, 'id' | 'createdAt' | 'updatedAt'>) {
  const timestamp = new Date().toISOString()
  const resume: Resume = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('resumes', resume)
  return resume
}

export async function updateResume(resume: Resume) {
  const updated = { ...resume, updatedAt: new Date().toISOString() }
  await putRecord('resumes', updated)
  return updated
}

export async function deleteResume(resumeId: string) {
  return deleteRecord('resumes', resumeId)
}

export function getResumeEffectiveness(resumes: Resume[], applications: JobApplication[], interviews: { applicationId: string }[], offers: { applicationId: string }[]) {
  return resumes.map((resume) => {
    const associatedApplications = applications.filter((application) => (application as JobApplication & { resumeId?: string }).resumeId === resume.id)
    const ids = new Set(associatedApplications.map((application) => application.id))
    return {
      resume,
      applications: associatedApplications.length,
      interviews: interviews.filter((interview) => ids.has(interview.applicationId)).length,
      offers: offers.filter((offer) => ids.has(offer.applicationId)).length,
    }
  })
}
