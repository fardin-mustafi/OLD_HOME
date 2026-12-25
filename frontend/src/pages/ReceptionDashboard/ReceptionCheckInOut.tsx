import { useMemo, useState } from 'react'
import { CheckCircle2, Download, LogIn, LogOut } from 'lucide-react'

import { readVisitorRecords, saveVisitorRecords, type Visitor } from '../AdminDashboard/visitorData'
import { exportCsv } from './exportCsv'
import './ReceptionCheckInOut.css'

interface Props { query: string }

function formatStamp(value?: string) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function ReceptionCheckInOut({ query }: Props) {
  const [visits, setVisits] = useState(readVisitorRecords)
  const [statusFilter, setStatusFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => visits
    .filter(visit => ['Approved', 'Checked In', 'Completed'].includes(visit.status))
    .filter(visit => `${visit.visitorId} ${visit.name} ${visit.resident} ${visit.status}`.toLowerCase().includes(query.trim().toLowerCase()))
    .filter(visit => statusFilter === 'All' || visit.status === statusFilter),
  [visits, query, statusFilter])

  const updateVisit = (visit: Visitor, action: 'check-in' | 'check-out') => {
    if (action === 'check-in' && visit.status !== 'Approved') {
      setError('Only approved visits can be checked in.')
      return
    }
    if (action === 'check-out' && visit.status !== 'Checked In') {
      setError('Only checked-in visitors can be checked out.')
      return
    }

    const now = new Date().toISOString()
    const updated = visits.map(item => item.id === visit.id
      ? action === 'check-in'
        ? { ...item, status: 'Checked In' as const, checkedInAt: now, checkedOutAt: undefined }
        : { ...item, status: 'Completed' as const, checkedOutAt: now }
      : item)

    try {
      saveVisitorRecords(updated)
      setVisits(updated)
      setMessage(action === 'check-in' ? `${visit.name} checked in.` : `${visit.name} checked out.`)
      setError('')
    } catch (saveError) {
      console.error('Unable to save visitor check-in/out.', saveError)
      setError('Could not save this check-in/out action. Please try again.')
    }
  }

  const downloadCsv = () => exportCsv('old-home-check-in-out', [
    'Visitor ID', 'Visitor Name', 'Resident', 'Visit Date', 'Visit Time',
    'Status', 'Checked In At', 'Checked Out At'
  ], filtered.map(visit => [
    visit.visitorId, visit.name, visit.resident, visit.visitDate, visit.visitTime,
    visit.status, visit.checkedInAt ?? '', visit.checkedOutAt ?? ''
  ]))

  return (
    <div className="reception-check-page">
      <div className="reception-page-heading"><div><span className="reception-kicker">VISITOR DESK</span><h2>Check-in / Check-out</h2><p>Record arrivals and departures for approved visits.</p></div></div>
      {message && <div className="reception-message"><CheckCircle2 size={17} />{message}</div>}
      {error && <div className="reception-error" role="alert">{error}</div>}
      <section className="reception-list-panel">
        <div className="reception-list-toolbar">
          <div><h3>Approved visitor schedule</h3><p>{filtered.length} records shown</p></div>
          <div className="reception-toolbar-actions">
            <label className="reception-filter"><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter check-in status"><option value="All">All active and completed</option><option value="Approved">Approved</option><option value="Checked In">Checked In</option><option value="Completed">Completed</option></select></label>
            <button type="button" className="reception-export-button" onClick={downloadCsv}><Download size={15} />Export CSV</button>
          </div>
        </div>
        <div className="reception-table-wrap">
          <table className="reception-table reception-check-table">
            <thead><tr><th>VISITOR</th><th>RESIDENT</th><th>VISIT TIME</th><th>CHECKED IN</th><th>CHECKED OUT</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>{filtered.map(visit => (
              <tr key={visit.id}>
                <td><strong>{visit.name}</strong><span>{visit.visitorId}</span></td>
                <td>{visit.resident}</td>
                <td>{visit.visitDate}<span>{visit.visitTime}</span></td>
                <td>{formatStamp(visit.checkedInAt)}</td>
                <td>{formatStamp(visit.checkedOutAt)}</td>
                <td><span className={`reception-status reception-status-${visit.status.toLowerCase().replace(/\s+/g, '-')}`}>{visit.status}</span></td>
                <td>{visit.status === 'Approved'
                  ? <button type="button" className="reception-action-approve" onClick={() => updateVisit(visit, 'check-in')}><LogIn size={15} />Check In</button>
                  : visit.status === 'Checked In'
                    ? <button type="button" className="reception-action-neutral" onClick={() => updateVisit(visit, 'check-out')}><LogOut size={15} />Check Out</button>
                    : <span className="reception-complete-label">Visit completed</span>}
                </td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="reception-empty">No approved visits match this search or filter.</div>}
        </div>
      </section>
    </div>
  )
}
