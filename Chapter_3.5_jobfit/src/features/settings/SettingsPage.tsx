import { Download, HardDrive, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getAllRecords } from '../../database/repositories'
import {
  exportCompleteBackup,
  importCompleteBackup,
  previewBackup,
  toCsv,
  validateBackup,
  type BackupPayload,
} from '../../services/backupService'

export function SettingsPage() {
  const [backupDate, setBackupDate] = useState(() => localStorage.getItem('career-pilot-last-backup') || 'No backup recorded')
  const [storageUsage, setStorageUsage] = useState('Checking browser storage...')
  const [preview, setPreview] = useState<Array<{ store: string; incoming: number; existing: number }>>([])
  const [importPayload, setImportPayload] = useState<BackupPayload>()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if ('storage' in navigator && navigator.storage?.estimate) {
      navigator.storage.estimate().then((estimate) => {
        if (!active) return
        const used = estimate.usage ?? 0
        const quota = estimate.quota ?? 0
        setStorageUsage(`${(used / 1024 / 1024).toFixed(2)} MB used${quota ? ` of ${(quota / 1024 / 1024).toFixed(0)} MB browser quota` : ''}`)
      })
    }
    return () => {
      active = false
    }
  }, [])

  function downloadFile(content: string, name: string, type: string) {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    URL.revokeObjectURL(url)
  }

  async function exportJson() {
    try {
      const payload = await exportCompleteBackup()
      downloadFile(JSON.stringify(payload, null, 2), `career-pilot-backup-${payload.exportedAt.slice(0, 10)}.json`, 'application/json')
      const date = new Date(payload.exportedAt).toLocaleString()
      setBackupDate(date)
      localStorage.setItem('career-pilot-last-backup', date)
      setMessage('Complete JSON backup downloaded.')
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to export backup.')
    }
  }

  async function exportCsv() {
    try {
      const applications = await getAllRecords('applications')
      downloadFile(toCsv(applications as unknown as Array<Record<string, unknown>>), 'career-pilot-applications.csv', 'text/csv')
      setMessage('Application CSV downloaded.')
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to export CSV.')
    }
  }

  async function selectImport(file?: File) {
    setPreview([])
    setImportPayload(undefined)
    setMessage('')
    setError('')
    if (!file) return
    try {
      const text = await file.text()
      const parsed: unknown = JSON.parse(text)
      const result = validateBackup(parsed)
      if (!result.valid) {
        setError(result.errors.join(' '))
        return
      }
      if (!result.payload) return
      setImportPayload(result.payload)
      setPreview(await previewBackup(result.payload))
    } catch {
      setError('The selected file is not valid JSON.')
    }
  }

  async function confirmImport() {
    if (!importPayload) return
    if (!window.confirm('Import this backup? Existing records with matching IDs will be updated. No valid records will be silently discarded.')) return
    try {
      const result = await importCompleteBackup(importPayload)
      setMessage(`Import complete: ${result.imported} records imported; ${result.skipped} invalid records skipped.`)
      setPreview([])
      setImportPayload(undefined)
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Import could not be completed.')
    }
  }

  return (
    <section className="settings-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Data management</p><h1>Settings & Backup</h1></div>
      </header>

      {message && <div className="settings-message success">{message}</div>}
      {error && <div className="settings-message error">{error}</div>}

      <div className="settings-grid">
        <section className="details-card">
          <h2><Download size={17} /> Export</h2>
          <p className="muted-copy">Create a complete local JSON backup or export applications as CSV.</p>
          <div className="settings-actions">
            <button className="primary-button" type="button" onClick={() => void exportJson()}><Download size={16} /> Export JSON backup</button>
            <button className="secondary-button" type="button" onClick={() => void exportCsv()}><Download size={16} /> Export CSV</button>
          </div>
          <dl className="settings-details"><div><dt>Last backup</dt><dd>{backupDate}</dd></div></dl>
        </section>

        <section className="details-card">
          <h2><Upload size={17} /> Import</h2>
          <p className="muted-copy">Select a CareerPilot JSON backup to validate it before import.</p>
          <input className="settings-file" type="file" accept=".json,application/json" onChange={(event) => void selectImport(event.target.files?.[0])} />
          {preview.length > 0 && (
            <div className="import-preview">
              <b>Import preview</b>
              {preview.filter((item) => item.incoming > 0).map((item) => (
                <div key={item.store}><span>{item.store}</span><b>{item.incoming} incoming • {item.existing} existing</b></div>
              ))}
              <button className="primary-button" type="button" onClick={() => void confirmImport()}><Upload size={16} /> Confirm import</button>
            </div>
          )}
        </section>

        <section className="details-card">
          <h2><HardDrive size={17} /> Browser storage</h2>
          <p>{storageUsage}</p>
          <div className="storage-warning">
            <b>Local-first limitation</b>
            <p>IndexedDB data belongs to this browser and device. Clearing site data can remove it. Vercel deployment does not synchronize or back up browser storage.</p>
          </div>
        </section>

        <section className="details-card">
          <h2>Backup & integrity guidance</h2>
          <ul className="settings-list">
            <li>Automatic persistence occurs after each application change.</li>
            <li>Keep external JSON backups on a separate device or storage location.</li>
            <li>Restore confirmation is required before records are written.</li>
            <li>Schema version 2 is active and future migrations must preserve existing stores.</li>
          </ul>
        </section>
      </div>
    </section>
  )
}
