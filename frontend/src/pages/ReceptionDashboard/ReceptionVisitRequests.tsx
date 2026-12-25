import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { CalendarDays, CheckCircle2, Download, Filter, Search, XCircle } from 'lucide-react'

import { readVisitorRecords, saveVisitorRecords, type Visitor } from '../AdminDashboard/visitorData'
import { exportCsv } from './exportCsv'
import './ReceptionVisitRequests.css'

interface Props { query: string }

function getToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatDate(value: string) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ReceptionVisitRequests({ query }: Props) {
  const [visits, setVisits] = useState(readVisitorRecords)
  const [statusFilter, setStatusFilter] = useState('Pending')
  const [rescheduling, setRescheduling] = useState<Visitor | null>(null)
  const [visitDate, setVisitDate] = useState('')
  const [visitTime, setVisitTime] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => visits.filter(visit => {
    const text = `${visit.visitorId} ${visit.name} ${visit.email} ${visit.resident} ${visit.status}`.toLowerCase()
    return text.includes(query.trim().toLowerCase()) &&
      (statusFilter === 'All' || visit.status === statusFilter)
  }), [visits, query, statusFilter])

  const persist = (updated: Visitor[]) => {
    try {
      saveVisitorRecords(updated)
      setVisits(updated)
      setMessage('Visit request updated.')
      setError('')
      return true
    } catch (saveError) {
      console.error('Unable to update visit requests.', saveError)
      setError('Could not save this update. Please try again.')
      return false
    }
  }

  const updateStatus = (visit: Visitor, status: Visitor['status']) => {
    persist(visits.map(item => item.id === visit.id ? { ...item, status } : item))
  }

  const openReschedule = (visit: Visitor) => {
    setRescheduling(visit)
    setVisitDate(visit.visitDate)
    setVisitTime(visit.visitTime)
    setError('')
  }

  const submitReschedule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!rescheduling || !visitDate || !visitTime) return
    if (visitDate < getToday()) {
      setError('Choose today or a future date for the rescheduled visit.')
      return
    }
    const updated = visits.map(item => item.id === rescheduling.id
      ? { ...item, visitDate, visitTime, status: 'Rescheduled' as const }
      : item)
    if (persist(updated)) setRescheduling(null)
  }

  const downloadCsv = () => exportCsv('old-home-visit-requests', [
    'Visitor ID', 'Visitor Name', 'Email', 'Phone', 'Resident', 'Relationship',
    'Visit Date', 'Visit Time', 'Purpose', 'Status'
  ], filtered.map(visit => [
    visit.visitorId, visit.name, visit.email, visit.phone, visit.resident,
    visit.relationship, visit.visitDate, visit.visitTime, visit.purpose, visit.status
  ]))

  return (
    <div className="reception-visits-page">
      <div className="reception-page-heading">
        <div><span className="reception-kicker">VISITOR SERVICES</span><h2>Visit Requests</h2><p>Review and coordinate visit appointments.</p></div>
      </div>
      {message && <div className="reception-message"><CheckCircle2 size={17} />{message}</div>}
      {error && <div className="reception-error" role="alert">{error}</div>}
      <section className="reception-list-panel">
        <div className="reception-list-toolbar">
          <div><h3>Visitor bookings</h3><p>{filtered.length} records shown</p></div>
          <div className="reception-toolbar-actions">
            <label className="reception-filter"><Filter size={15} /><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter visit status">
              <option value="Pending">Pending</option><option value="All">All statuses</option><option value="Approved">Approved</option><option value="Rescheduled">Rescheduled</option><option value="Declined">Declined</option><option value="Rejected">Rejected</option><option value="Checked In">Checked In</option><option value="Completed">Completed</option>
            </select></label>
            <button type="button" className="reception-export-button" onClick={downloadCsv}><Download size={15} />Export CSV</button>
          </div>
        </div>
        <div className="reception-table-wrap">
          <table className="reception-table reception-visit-table">
            <thead><tr><th>VISITOR</th><th>RESIDENT</th><th>DATE / TIME</th><th>PURPOSE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>{filtered.map(visit => (
              <tr key={visit.id}>
                <td><strong>{visit.name}</strong><span>{visit.visitorId} · {visit.email}</span></td>
                <td>{visit.resident}<span>{visit.relationship}</span></td>
                <td>{formatDate(visit.visitDate)}<span>{visit.visitTime}</span></td>
                <td>{visit.purpose || '—'}</td>
                <td><span className={`reception-status reception-status-${visit.status.toLowerCase().replace(/\s+/g, '-')}`}>{visit.status}</span></td>
                <td><div className="reception-row-actions">
                  {visit.status === 'Pending' && <button type="button" className="reception-action-approve" title="Approve request" onClick={() => updateStatus(visit, 'Approved')}><CheckCircle2 size={15} />Approve</button>}
                  {['Pending', 'Approved', 'Rescheduled'].includes(visit.status) && <button type="button" className="reception-action-neutral" title="Reschedule visit" onClick={() => openReschedule(visit)}><CalendarDays size={15} />Reschedule</button>}
                  {visit.status === 'Pending' && <button type="button" className="reception-action-decline" title="Decline request" onClick={() => updateStatus(visit, 'Declined')}><XCircle size={15} />Decline</button>}
                </div></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="reception-empty"><Search size={30} /><strong>No visit requests found.</strong><span>Try changing the status filter or search.</span></div>}
        </div>
      </section>

      {rescheduling && <div className="reception-modal-backdrop" onClick={() => setRescheduling(null)}>
        <form className="reception-modal reception-reschedule-modal" onSubmit={submitReschedule} onClick={event => event.stopPropagation()}>
          <div className="reception-modal-heading"><div><span className="reception-kicker">VISIT COORDINATION</span><h3>Reschedule visit</h3><p>{rescheduling.name} · {rescheduling.resident}</p></div><button type="button" aria-label="Close" onClick={() => setRescheduling(null)}>×</button></div>
          <div className="reception-form-grid">
            <label>New visit date<input type="date" min={getToday()} value={visitDate} onChange={event => setVisitDate(event.target.value)} required /></label>
            <label>New visit time<input type="time" value={visitTime} onChange={event => setVisitTime(event.target.value)} required /></label>
          </div>
          <div className="reception-modal-actions"><button type="button" className="reception-cancel-button" onClick={() => setRescheduling(null)}>Cancel</button><button type="submit" className="reception-primary-button">Save new time</button></div>
        </form>
      </div>}
    </div>
  )
}
