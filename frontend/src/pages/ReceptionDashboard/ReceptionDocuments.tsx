import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Download, FileText, Plus } from 'lucide-react'

import { readAdmissions } from '../AdminDashboard/admissionData'
import {
  readReceptionDocuments,
  saveReceptionDocuments,
  type ReceptionDocument,
  type ReceptionDocumentStatus
} from './receptionData'
import { exportCsv } from './exportCsv'
import './ReceptionDocuments.css'

interface Props { query: string }

const today = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatDate(value: string) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ReceptionDocuments({ query }: Props) {
  const [documents, setDocuments] = useState(readReceptionDocuments)
  const [applications] = useState(readAdmissions)
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [applicationId, setApplicationId] = useState(applications[0]?.applicationId ?? '')
  const [documentName, setDocumentName] = useState('')
  const [status, setStatus] = useState<ReceptionDocumentStatus>('Received')
  const [date, setDate] = useState(today())
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => documents.filter(document => {
    const text = `${document.applicationId} ${document.applicantName} ${document.documentName} ${document.status}`.toLowerCase()
    return text.includes(query.trim().toLowerCase()) &&
      (statusFilter === 'All' || document.status === statusFilter)
  }), [documents, query, statusFilter])

  const save = (records: ReceptionDocument[], messageText: string) => {
    try {
      saveReceptionDocuments(records)
      setDocuments(records)
      setMessage(messageText)
      setError('')
      return true
    } catch (saveError) {
      console.error('Unable to save admission documents.', saveError)
      setError('Could not save this document record. Please try again.')
      return false
    }
  }

  const addDocument = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const application = applications.find(item => item.applicationId === applicationId)
    if (!application) {
      setError('Select an admission application before adding a document.')
      return
    }
    const record: ReceptionDocument = {
      id: Date.now(),
      applicationId: application.applicationId,
      applicantName: application.fullName,
      documentName: documentName.trim(),
      status,
      date
    }
    if (save([record, ...documents], 'Document record added.')) {
      setDocumentName('')
      setStatus('Received')
      setDate(today())
      setShowForm(false)
    }
  }

  const updateStatus = (document: ReceptionDocument, nextStatus: ReceptionDocumentStatus) => {
    const updated = documents.map(item => item.id === document.id
      ? { ...item, status: nextStatus, date: nextStatus === 'Received' ? today() : item.date }
      : item)
    save(updated, `Document marked ${nextStatus.toLowerCase()}.`)
  }

  const downloadCsv = () => exportCsv('old-home-admission-documents', [
    'Application ID', 'Applicant', 'Document Name', 'Received Status', 'Date'
  ], filtered.map(document => [
    document.applicationId, document.applicantName, document.documentName, document.status, document.date
  ]))

  return (
    <div className="reception-documents-page">
      <div className="reception-page-heading"><div><span className="reception-kicker">ADMISSION RECORDS</span><h2>Documents</h2><p>Track documents submitted for each admission application.</p></div><button type="button" className="reception-primary-button" onClick={() => { setShowForm(true); setError('') }}><Plus size={16} />Add Document</button></div>
      {message && <div className="reception-message"><CheckCircle2 size={17} />{message}</div>}
      {error && <div className="reception-error" role="alert">{error}</div>}
      <section className="reception-list-panel">
        <div className="reception-list-toolbar">
          <div><h3>Document checklist</h3><p>{filtered.length} records shown</p></div>
          <div className="reception-toolbar-actions">
            <label className="reception-filter"><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter document status"><option value="All">All statuses</option><option value="Received">Received</option><option value="Pending">Pending</option></select></label>
            <button type="button" className="reception-export-button" onClick={downloadCsv}><Download size={15} />Export CSV</button>
          </div>
        </div>
        <div className="reception-table-wrap">
          <table className="reception-table reception-documents-table">
            <thead><tr><th>APPLICATION</th><th>APPLICANT</th><th>DOCUMENT</th><th>STATUS</th><th>DATE</th><th>UPDATE STATUS</th></tr></thead>
            <tbody>{filtered.map(document => (
              <tr key={document.id}>
                <td>{document.applicationId}</td><td>{document.applicantName}</td><td><strong>{document.documentName}</strong></td>
                <td><span className={`reception-status reception-status-${document.status.toLowerCase()}`}>{document.status}</span></td>
                <td>{formatDate(document.date)}</td>
                <td><select className="reception-status-select" value={document.status} onChange={event => updateStatus(document, event.target.value as ReceptionDocumentStatus)} aria-label={`Update ${document.documentName} status`}><option value="Pending">Pending</option><option value="Received">Received</option></select></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="reception-empty"><FileText size={30} /><strong>No document records found.</strong><span>Add a document or change your filters.</span></div>}
        </div>
      </section>

      {showForm && <div className="reception-modal-backdrop" onClick={() => setShowForm(false)}>
        <form className="reception-modal reception-document-modal" onSubmit={addDocument} onClick={event => event.stopPropagation()}>
          <div className="reception-modal-heading"><div><span className="reception-kicker">APPLICATION FILE</span><h3>Record a document</h3><p>Link the document to an applicant.</p></div><button type="button" aria-label="Close" onClick={() => setShowForm(false)}>×</button></div>
          {applications.length === 0 ? <p className="reception-empty-copy">Add an admission application first.</p> : <div className="reception-form-grid">
            <label className="reception-form-full">Applicant<select required value={applicationId} onChange={event => setApplicationId(event.target.value)}>{applications.map(application => <option key={application.id} value={application.applicationId}>{application.applicationId} · {application.fullName}</option>)}</select></label>
            <label className="reception-form-full">Document name<input required value={documentName} onChange={event => setDocumentName(event.target.value)} placeholder="e.g. National ID copy" /></label>
            <label>Status<select value={status} onChange={event => setStatus(event.target.value as ReceptionDocumentStatus)}><option value="Received">Received</option><option value="Pending">Pending</option></select></label>
            <label>Date<input required type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
          </div>}
          <div className="reception-modal-actions"><button type="button" className="reception-cancel-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="reception-primary-button" disabled={applications.length === 0}><Plus size={15} />Save Document</button></div>
        </form>
      </div>}
    </div>
  )
}
