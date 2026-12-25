import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  CalendarDays,
  ClipboardList,
  LogIn,
  FileText,
  BedDouble,
  ArrowUpRight,
  Clock3
} from 'lucide-react'

import { readVisitorRecords, type Visitor } from '../AdminDashboard/visitorData'
import { readAdmissions } from '../AdminDashboard/admissionData'
import { readRooms } from '../AdminDashboard/roomData'
import './ReceptionOverview.css'

interface Props {
  query: string
  onNavigate: (page: string) => void
}

function getToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatTime(value: string) {
  if (!value) return '—'
  const [hours, minutes] = value.split(':').map(Number)
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return value
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export default function ReceptionOverview({ query, onNavigate }: Props) {
  const [visitors] = useState(readVisitorRecords)
  const [admissions] = useState(readAdmissions)
  const [rooms] = useState(readRooms)
  const today = getToday()
  const todaysVisits = useMemo(() =>
    visitors.filter(visit => visit.visitDate === today)
      .filter(visit => `${visit.name} ${visit.visitorId} ${visit.resident}`.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => a.visitTime.localeCompare(b.visitTime)),
  [visitors, today, query])
  const pendingRequests = visitors.filter(visit => visit.status === 'Pending').length
  const checkedIn = visitors.filter(visit => visit.status === 'Checked In').length
  const pendingAdmissions = admissions.filter(application => application.status === 'Pending')
  const availableRooms = rooms.filter(room => room.status !== 'Maintenance' && room.occupied < room.capacity).length

  return (
    <div className="reception-overview">
      <div className="reception-welcome">
        <div>
          <span className="reception-kicker">RECEPTION & ADMISSION OVERVIEW</span>
          <h2>Good day, Sadia <span>✦</span></h2>
          <p>Here is the visit and admission activity for today.</p>
        </div>
        <button type="button" className="reception-primary-button" onClick={() => onNavigate('Admission Applications')}>
          <FileText size={16} /> New Application
        </button>
      </div>

      <section className="reception-stats-grid">
        <ReceptionStat icon={<CalendarDays />} label="Today's Visits" value={visitors.filter(visit => visit.visitDate === today).length} detail={`${todaysVisits.length} matching your search`} />
        <ReceptionStat icon={<ClipboardList />} label="Pending Requests" value={pendingRequests} detail="Awaiting review" />
        <ReceptionStat icon={<LogIn />} label="Checked-in Visitors" value={checkedIn} detail="Currently on site" />
        <ReceptionStat icon={<FileText />} label="Pending Admissions" value={pendingAdmissions.length} detail="Awaiting processing" />
        <ReceptionStat icon={<BedDouble />} label="Available Rooms" value={availableRooms} detail="With open bed capacity" />
      </section>

      <section className="reception-overview-grid">
        <div className="reception-panel">
          <div className="reception-panel-heading">
            <div><h3>Today's visits</h3><p>{todaysVisits.length} visits scheduled today</p></div>
            <button type="button" className="reception-link-button" onClick={() => onNavigate('Check-in / Check-out')}>Check-in desk <ArrowUpRight size={14} /></button>
          </div>
          <div className="reception-table-wrap">
            <table className="reception-table">
              <thead><tr><th>VISITOR</th><th>RESIDENT</th><th>TIME</th><th>STATUS</th></tr></thead>
              <tbody>
                {todaysVisits.map(visit => <tr key={visit.id}>
                  <td><strong>{visit.name}</strong><span>{visit.visitorId}</span></td>
                  <td>{visit.resident}</td>
                  <td>{formatTime(visit.visitTime)}</td>
                  <td><VisitBadge status={visit.status} /></td>
                </tr>)}
              </tbody>
            </table>
            {todaysVisits.length === 0 && <div className="reception-empty">No visits match today’s schedule.</div>}
          </div>
        </div>

        <div className="reception-panel">
          <div className="reception-panel-heading">
            <div><h3>Pending admissions</h3><p>Applications requiring attention</p></div>
            <button type="button" className="reception-link-button" onClick={() => onNavigate('Admission Applications')}>View all <ArrowUpRight size={14} /></button>
          </div>
          <div className="reception-pending-list">
            {pendingAdmissions.slice(0, 5).map(application => (
              <div className="reception-pending-row" key={application.id}>
                <span className="reception-person-avatar">{application.fullName.charAt(0).toUpperCase()}</span>
                <div><strong>{application.fullName}</strong><span>{application.applicationId} · {application.guardianName}</span></div>
                <span className="reception-pending-pill">Pending</span>
              </div>
            ))}
            {pendingAdmissions.length === 0 && <div className="reception-empty">No pending applications.</div>}
          </div>
          <button type="button" className="reception-panel-action" onClick={() => onNavigate('Visit Requests')}><Clock3 size={15} /> Review visit requests</button>
        </div>
      </section>
    </div>
  )
}

function ReceptionStat({ icon, label, value, detail }: { icon: ReactNode, label: string, value: number, detail: string }) {
  return (
    <article className="reception-stat-card">
      <div className="reception-stat-top"><span className="reception-stat-icon">{icon}</span><span>{label}</span></div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  )
}

function VisitBadge({ status }: { status: Visitor['status'] }) {
  return <span className={`reception-status reception-status-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>
}
