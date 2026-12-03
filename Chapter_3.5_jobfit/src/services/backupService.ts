import { getDatabase } from '../database/db'

export const BACKUP_STORES = [
  'applications',
  'companies',
  'recruiters',
  'recruiterCommunications',
  'interviews',
  'followUps',
  'reminders',
  'resumes',
  'documents',
  'offers',
  'activities',
  'goals',
  'skills',
  'careerPreparation',
  'settings',
] as const

export type BackupPayload = {
  format: 'career-pilot-backup'
  version: 1 | 2
  exportedAt: string
  stores: Partial<Record<(typeof BACKUP_STORES)[number], unknown[]>>
}

export async function exportCompleteBackup() {
  const database = await getDatabase()
  const stores: BackupPayload['stores'] = {}
  for (const storeName of BACKUP_STORES) {
    stores[storeName] = await database.getAll(storeName)
  }
  return {
    format: 'career-pilot-backup',
    version: 2,
    exportedAt: new Date().toISOString(),
    stores,
  } satisfies BackupPayload
}

export function validateBackup(payload: unknown): { valid: boolean; errors: string[]; payload?: BackupPayload } {
  const errors: string[] = []
  if (!payload || typeof payload !== 'object') return { valid: false, errors: ['Backup must be a JSON object.'] }
  const record = payload as Partial<BackupPayload>
  if (record.format !== 'career-pilot-backup') errors.push('This is not a CareerPilot backup.')
  if (typeof record.version !== 'number' || (record.version !== 1 && record.version !== 2)) errors.push('Unsupported backup schema version.')
  if (!record.stores || typeof record.stores !== 'object' || Array.isArray(record.stores)) errors.push('Backup stores are missing.')
  if (errors.length) return { valid: false, errors }

  for (const [storeName, records] of Object.entries(record.stores)) {
    if (!BACKUP_STORES.includes(storeName as (typeof BACKUP_STORES)[number])) {
      errors.push(`Unknown store "${storeName}" was skipped.`)
    } else if (!Array.isArray(records)) {
      errors.push(`Store "${storeName}" must contain an array.`)
    }
  }
  if (errors.length) return { valid: false, errors }
  return { valid: true, errors: [], payload: record as BackupPayload }
}

export async function previewBackup(payload: BackupPayload) {
  const database = await getDatabase()
  const preview: Array<{ store: string; incoming: number; existing: number }> = []
  for (const storeName of BACKUP_STORES) {
    const records = payload.stores[storeName]
    if (Array.isArray(records)) {
      preview.push({
        store: storeName,
        incoming: records.length,
        existing: await database.count(storeName),
      })
    }
  }
  return preview
}

export async function importCompleteBackup(payload: BackupPayload) {
  const database = await getDatabase()
  const transaction = database.transaction(BACKUP_STORES as unknown as (typeof BACKUP_STORES)[number][], 'readwrite')
  let imported = 0
  let skipped = 0

  for (const storeName of BACKUP_STORES) {
    const records = payload.stores[storeName]
    if (!Array.isArray(records)) continue
    const store = transaction.objectStore(storeName)
    for (const record of records) {
      if (!record || typeof record !== 'object') {
        skipped++
        continue
      }
      const key = store.keyPath === 'key'
        ? (record as { key?: string }).key
        : (record as { id?: string }).id
      if (!key) {
        skipped++
        continue
      }
      await store.put(record as never)
      imported++
    }
  }

  await transaction.done
  return { imported, skipped }
}

export function toCsv(rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return ''
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))]
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value)
    return `"${text.replace(/"/g, '""')}"`
  }
  return [
    headers.map(escape).join(','),
    ...rows.map((row) => headers.map((header) => escape(row[header])).join(',')),
  ].join('\r\n')
}
