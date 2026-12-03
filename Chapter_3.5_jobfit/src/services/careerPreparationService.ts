import { getAllRecords, putRecord } from '../database/repositories'
import type { CareerPreparation } from '../database/schema'

function createId() {
  return crypto.randomUUID()
}

export type CareerPreparationInput = Omit<CareerPreparation, 'id' | 'createdAt' | 'updatedAt'>

export async function getCareerPreparationRecords() {
  const records = await getAllRecords('careerPreparation')
  return records.map((record) => ({
    ...record,
    category: record.category ?? ('Career goal' as CareerPreparation['category']),
    progress: record.progress ?? 0,
  }))
}

export async function createCareerPreparationRecord(input: CareerPreparationInput) {
  const timestamp = new Date().toISOString()
  const record: CareerPreparation = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('careerPreparation', record)
  return record
}

export async function updateCareerPreparationRecord(record: CareerPreparation) {
  const updated = { ...record, updatedAt: new Date().toISOString() }
  await putRecord('careerPreparation', updated)
  return updated
}
