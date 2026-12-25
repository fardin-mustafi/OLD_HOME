import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, ClipboardCheck, Download, Plus } from 'lucide-react'

import { readAdmissions } from '../AdminDashboard/admissionData'
import {
  readReceptionAssessments,
  saveReceptionAssessments,
  type AssessmentResult,
  type ReceptionAssessment as AssessmentRecord
} from './receptionData'
import { exportCsv } from './exportCsv'
import './ReceptionAssessment.css'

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

export default function ReceptionAssessment({ query }: Props) {
  const [assessments, setAssessments] = useState(readReceptionAssessments)
  const [applications] = useState(readAdmissions)
  const [resultFilter, setResultFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [applicationId, setApplicationId] = useState(applications[0]?.applicationId ?? '')
  const [assessmentDate, setAssessmentDate] = useState(today())
  const [notes, setNotes] = useState('')
  const [result, setResult] = useState<AssessmentResult>('Pending')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => assessments.filter(assessment => {
    const text = `${assessment.applicationId} ${assessment.applicantName} ${assessment.notes} ${assessment.result}`.toLowerCase()
    return text.includes(query.trim().toLowerCase()) &&
      (resultFilter === 'All' || assessment.result === resultFilter)
  }), [assessments, query, resultFilter])

  const persist = (records: AssessmentRecord[], notification: string) => {
    try {
      saveReceptionAssessments(records)
      setAssessments(records)
      setMessage(notification)
      setError('')
      return true
    } catch (saveError) {
      console.error('Unable to save admission assessments.', saveError)
      setError('Could not save this assessment. Please try again.')
      return false
    }
  }

  const addAssessment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const application = applications.find(item => item.applicationId === applicationId)
    if (!application) {
      setError('Select an admission application before recording an assessment.')
      return
    }
    const record: AssessmentRecord = {
      id: Date.now(),
      applicationId: application.applicationId,
      applicantName: application.fullName,
      assessmentDate,
      notes: notes.trim(),
      result
    }
    if (persist([record, ...assessments], 'Assessment recorded.')) {
      setNotes('')
      setAssessmentDate(today())
      setResult('Pending')
      setShowForm(false)
    }
  }

  const updateResult = (assessment: AssessmentRecord, nextResult: AssessmentResult) => {
    const updated = assessments.map(item => item.id === assessment.id ? { ...item, result: nextResult } : item)
    persist(updated, `Assessment result updated to ${nextResult}.`)
  }

  const downloadCsv = () => exportCsv('old-home-admission-assessments', [
    'Application ID', 'Applicant', 'Assessment Date', 'Notes', 'Result'
  ], filtered.map(assessment => [
    assessment.applicationId, assessment.applicantName, assessment.assessmentDate, assessment.notes, assessment.result
  ]))

  return (
    <div className="reception-assessment-page">
      <div className="reception-page-heading"><div><span className="reception-kicker">ADMISSION REVIEW</span><h2>Assessment</h2><p>Record assessment dates, notes and results for applicants.</p></div><button type="button" className="reception-primary-button" onClick={() => { setShowForm(true); setError('') }}><Plus size={16} />New Assessment</button></div>
      {message && <div className="reception-message"><CheckCircle2 size={17} />{message}</div>}
      {error && <div className="reception-error" role="alert">{error}</div>}
      <section className="reception-list-panel">
        <div className="reception-list-toolbar">
          <div><h3>Applicant assessments</h3><p>{filtered.length} records shown</p></div>
          <div className="reception-toolbar-actions">
            <label className="reception-filter"><select value={resultFilter} onChange={event => setResultFilter(event.target.value)} aria-label="Filter assessment result"><option value="All">All results</option><option value="Pending">Pending</option><option value="Suitable">Suitable</option><option value="Further Assessment">Further Assessment</option><option value="Not Suitable">Not Suitable</option></select></label>
            <button type="button" className="reception-export-button" onClick={downloadCsv}><Download size={15} />Export CSV</button>
          </div>
        </div>
        <div className="reception-table-wrap">
          <table className="reception-table reception-assessment-table">
            <thead><tr><th>APPLICATION</th><th>APPLICANT</th><th>ASSESSMENT DATE</th><th>NOTES</th><th>RESULT</th><th>UPDATE RESULT</th></tr></thead>
            <tbody>{filtered.map(assessment => (
              <tr key={assessment.id}>
                <td>{assessment.applicationId}</td><td><strong>{assessment.applicantName}</strong></td><td>{formatDate(assessment.assessmentDate)}</td>
                <td className="reception-assessment-notes">{assessment.notes || '—'}</td>
                <td><span className={`reception-status reception-result-${assessment.result.toLowerCase().replace(/\s+/g, '-')}`}>{assessment.result}</span></td>
                <td><select className="reception-status-select" value={assessment.result} onChange={event => updateResult(assessment, event.target.value as AssessmentResult)} aria-label={`Update assessment result for ${assessment.applicantName}`}><option value="Pending">Pending</option><option value="Suitable">Suitable</option><option value="Further Assessment">Further Assessment</option><option value="Not Suitable">Not Suitable</option></select></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="reception-empty"><ClipboardCheck size={30} /><strong>No assessments found.</strong><span>Record an assessment or change your filters.</span></div>}
        </div>
      </section>

      {showForm && <div className="reception-modal-backdrop" onClick={() => setShowForm(false)}>
        <form className="reception-modal reception-assessment-modal" onSubmit={addAssessment} onClick={event => event.stopPropagation()}>
          <div className="reception-modal-heading"><div><span className="reception-kicker">APPLICANT REVIEW</span><h3>Record assessment</h3><p>Add the assessment outcome to the application file.</p></div><button type="button" aria-label="Close" onClick={() => setShowForm(false)}>×</button></div>
          {applications.length === 0 ? <p className="reception-empty-copy">Add an admission application first.</p> : <div className="reception-form-grid">
            <label className="reception-form-full">Applicant<select required value={applicationId} onChange={event => setApplicationId(event.target.value)}>{applications.map(application => <option key={application.id} value={application.applicationId}>{application.applicationId} · {application.fullName}</option>)}</select></label>
            <label>Assessment date<input required type="date" value={assessmentDate} onChange={event => setAssessmentDate(event.target.value)} /></label>
            <label>Result<select value={result} onChange={event => setResult(event.target.value as AssessmentResult)}><option value="Pending">Pending</option><option value="Suitable">Suitable</option><option value="Further Assessment">Further Assessment</option><option value="Not Suitable">Not Suitable</option></select></label>
            <label className="reception-form-full">Assessment notes<textarea rows={4} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Enter assessment notes" /></label>
          </div>}
          <div className="reception-modal-actions"><button type="button" className="reception-cancel-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="reception-primary-button" disabled={applications.length === 0}><Plus size={15} />Save Assessment</button></div>
        </form>
      </div>}
    </div>
  )
}
