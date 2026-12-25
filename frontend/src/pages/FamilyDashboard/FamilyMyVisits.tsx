import { CalendarDays, Clock3 } from 'lucide-react'
import { familyDemoProfile } from './familyDemoProfile'
import type { Visitor } from '../AdminDashboard/visitorData'
import './FamilyMyVisits.css'

interface Props {
  visits: Visitor[]
}

function familyStatus(status: Visitor['status']) {
  if (status === 'Rejected' || status === 'Declined') return 'Declined'
  if (status === 'Checked In' || status === 'Completed') return 'Approved'
  return status
}

export default function FamilyMyVisits({ visits }: Props) {
  const sortedVisits = [...visits].sort((a, b) =>
    `${b.visitDate} ${b.visitTime}`.localeCompare(`${a.visitDate} ${a.visitTime}`)
  )

  return (
    <div className="family-visits-page">
      <div className="family-page-intro">
        <div><span className="family-eyebrow">VISIT HISTORY</span><h2>My visits</h2><p>Requests and visit decisions for your linked resident.</p></div>
      </div>
      <section className="family-visits-list">
        {sortedVisits.map(visit => {
          const status = familyStatus(visit.status)
          return (
            <article className="family-visit-card" key={visit.id}>
              <div className="family-visit-date"><strong>{new Date(`${visit.visitDate}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit' })}</strong><span>{new Date(`${visit.visitDate}T00:00:00`).toLocaleDateString('en-GB', { month: 'short' })}</span></div>
              <div className="family-visit-main">
                <div className="family-visit-title"><h3>{visit.purpose}</h3><span className={`family-status family-status-${status.toLowerCase()}`}>{status}</span></div>
                <p>{visit.resident} · Room {familyDemoProfile.residentRoom}</p>
                <div className="family-visit-meta"><span><CalendarDays size={14} />{new Date(`${visit.visitDate}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span><Clock3 size={14} />{visit.visitTime}</span></div>
              </div>
            </article>
          )
        })}
        {sortedVisits.length === 0 && <div className="family-empty-state">No visit requests yet. Use Visit Booking to request a visit.</div>}
      </section>
    </div>
  )
}
