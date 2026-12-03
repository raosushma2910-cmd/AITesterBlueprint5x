import { getDatabase } from './db'
import type {
  Activity,
  CareerPreparation,
  Company,
  Document,
  FollowUp,
  Goal,
  Interview,
  JobApplication,
  Offer,
  Recruiter,
  RecruiterCommunication,
  Reminder,
  Resume,
  Skill,
} from './schema'

type StoreValueMap = {
  applications: JobApplication
  companies: Company
  recruiters: Recruiter
  recruiterCommunications: RecruiterCommunication
  interviews: Interview
  followUps: FollowUp
  reminders: Reminder
  resumes: Resume
  documents: Document
  offers: Offer
  activities: Activity
  goals: Goal
  skills: Skill
  careerPreparation: CareerPreparation
}

type StoreName = keyof StoreValueMap

export async function putRecord<K extends StoreName>(storeName: K, record: StoreValueMap[K]) {
  const database = await getDatabase()
  return database.put(storeName, record)
}

export async function getRecord<K extends StoreName>(storeName: K, id: string) {
  const database = await getDatabase()
  return database.get(storeName, id) as Promise<StoreValueMap[K] | undefined>
}

export async function getAllRecords<K extends StoreName>(storeName: K) {
  const database = await getDatabase()
  return database.getAll(storeName) as Promise<StoreValueMap[K][]>
}

export async function deleteRecord(storeName: StoreName, id: string) {
  const database = await getDatabase()
  return database.delete(storeName, id)
}
