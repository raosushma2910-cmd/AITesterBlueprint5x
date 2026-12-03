import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import {
  DATABASE_NAME,
  DATABASE_VERSION,
  type Activity,
  type CareerPreparation,
  type Company,
  type Document,
  type FollowUp,
  type Goal,
  type Interview,
  type JobApplication,
  type Offer,
  type Recruiter,
  type RecruiterCommunication,
  type Reminder,
  type Resume,
  type Setting,
  type Skill,
} from './schema'

interface CareerPilotDB extends DBSchema {
  applications: { key: string; value: JobApplication; indexes: { status: string; companyName: string } }
  companies: { key: string; value: Company; indexes: { name: string } }
  recruiters: { key: string; value: Recruiter; indexes: { companyId: string } }
  recruiterCommunications: { key: string; value: RecruiterCommunication; indexes: { recruiterId: string; applicationId: string; contactDate: string } }
  interviews: { key: string; value: Interview; indexes: { applicationId: string } }
  followUps: { key: string; value: FollowUp; indexes: { applicationId: string; scheduledAt: string } }
  reminders: { key: string; value: Reminder; indexes: { scheduledAt: string; status: string } }
  resumes: { key: string; value: Resume; indexes: { name: string } }
  documents: { key: string; value: Document; indexes: { applicationId: string; resumeId: string } }
  offers: { key: string; value: Offer; indexes: { applicationId: string; status: string } }
  activities: { key: string; value: Activity; indexes: { applicationId: string; occurredAt: string } }
  goals: { key: string; value: Goal }
  skills: { key: string; value: Skill; indexes: { name: string } }
  careerPreparation: { key: string; value: CareerPreparation }
  settings: { key: string; value: Setting }
}

let databasePromise: Promise<IDBPDatabase<CareerPilotDB>> | undefined

export function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDB<CareerPilotDB>(DATABASE_NAME, DATABASE_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains('applications')) {
          const applications = database.createObjectStore('applications', { keyPath: 'id' })
          applications.createIndex('status', 'status')
          applications.createIndex('companyName', 'companyName')
        }

        if (!database.objectStoreNames.contains('companies')) {
          const companies = database.createObjectStore('companies', { keyPath: 'id' })
          companies.createIndex('name', 'name')
        }

        if (!database.objectStoreNames.contains('recruiters')) {
          const recruiters = database.createObjectStore('recruiters', { keyPath: 'id' })
          recruiters.createIndex('companyId', 'companyId')
        }
        if (!database.objectStoreNames.contains('recruiterCommunications')) {
          const recruiterCommunications = database.createObjectStore('recruiterCommunications', { keyPath: 'id' })
          recruiterCommunications.createIndex('recruiterId', 'recruiterId')
          recruiterCommunications.createIndex('applicationId', 'applicationId')
          recruiterCommunications.createIndex('contactDate', 'contactDate')
        }

        if (!database.objectStoreNames.contains('interviews')) {
          const interviews = database.createObjectStore('interviews', { keyPath: 'id' })
          interviews.createIndex('applicationId', 'applicationId')
        }

        if (!database.objectStoreNames.contains('followUps')) {
          const followUps = database.createObjectStore('followUps', { keyPath: 'id' })
          followUps.createIndex('applicationId', 'applicationId')
          followUps.createIndex('scheduledAt', 'scheduledAt')
        }

        if (!database.objectStoreNames.contains('reminders')) {
          const reminders = database.createObjectStore('reminders', { keyPath: 'id' })
          reminders.createIndex('scheduledAt', 'scheduledAt')
          reminders.createIndex('status', 'status')
        }

        if (!database.objectStoreNames.contains('resumes')) {
          const resumes = database.createObjectStore('resumes', { keyPath: 'id' })
          resumes.createIndex('name', 'name')
        }

        if (!database.objectStoreNames.contains('documents')) {
          const documents = database.createObjectStore('documents', { keyPath: 'id' })
          documents.createIndex('applicationId', 'applicationId')
          documents.createIndex('resumeId', 'resumeId')
        }

        if (!database.objectStoreNames.contains('offers')) {
          const offers = database.createObjectStore('offers', { keyPath: 'id' })
          offers.createIndex('applicationId', 'applicationId')
          offers.createIndex('status', 'status')
        }

        if (!database.objectStoreNames.contains('activities')) {
          const activities = database.createObjectStore('activities', { keyPath: 'id' })
          activities.createIndex('applicationId', 'applicationId')
          activities.createIndex('occurredAt', 'occurredAt')
        }

        if (!database.objectStoreNames.contains('goals')) database.createObjectStore('goals', { keyPath: 'id' })
        if (!database.objectStoreNames.contains('skills')) {
          const skills = database.createObjectStore('skills', { keyPath: 'id' })
          skills.createIndex('name', 'name')
        }
        if (!database.objectStoreNames.contains('careerPreparation')) database.createObjectStore('careerPreparation', { keyPath: 'id' })
        if (!database.objectStoreNames.contains('settings')) database.createObjectStore('settings', { keyPath: 'key' })
      },
    })
  }

  return databasePromise
}
