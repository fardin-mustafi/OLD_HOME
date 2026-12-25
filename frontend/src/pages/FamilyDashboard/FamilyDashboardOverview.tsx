import { CalendarDays, HeartPulse, Bell, ArrowRight, UserRound } from 'lucide-react'
import { familyDemoProfile } from './familyDemoProfile'
import type { Visitor } from '../AdminDashboard/visitorData'
import './FamilyDashboardOverview.css'

interface Props {
  visits: Visitor[]
  onNavigate: (page: string) => void
}

const shareableUpdates = [
  {
    date: '2026-12-20',
    category: 'Daily life',
    title: 'Enjoyed the afternoon garden walk',
    detail: 'Mohammad joined the courtyard walk and spent time with other residents.',
  },
  {
    date: '2026-12-19',
    category: 'Wellbeing',
    title: 'Comfortable and settled today',
    detail: 'He participated in the group activity and had a relaxed afternoon.',
  },
]

function visitStatus(status: Visitor['status']) {
  if (status === 'Rejected') return 'Declined'
  if (status === 'Checked In' || status === 'Completed') return 'Approved'
  return status
}

export default function FamilyDashboardOverview({ visits, onNavigate }: Props) {
  const upcomingVisit = visits
    .filter(visit => visit.visitDate >= new Date().toISOString().slice(0, 10) && visit.status !== 'Rejected' && visit.status !== 'Declined')
    .sort((a, b) => `${a.visitDate} ${a.visitTime}`.localeCompare(`${b.visitDate} ${b.visitTime}`))[0]

  return (
    <div className="family-overview">
      <div className="family-page-intro">
        <div>
          <span className="family-eyebrow">FAMILY PORTAL</span>
          <h2>Welcome, {familyDemoProfile.name.split(' ')[0]}</h2>
          <p>Here is a private overview for your linked resident.</p>
        </div>
        <button type="button" className="family-primary-button" onClick={() => onNavigate('Visit Booking')}>
          <CalendarDays size={16} /> Book a Visit
        </button>
      </div>

      <section className="family-summary-grid">
        <article className="family-summary-card">
          <span className="family-summary-icon"><UserRound size={19} /></span>
          <div><small>LINKED RESIDENT</small><strong>{familyDemoProfile.resident}</strong><span>Room {familyDemoProfile.residentRoom}</span></div>
        </article>
        <article className="family-summary-card">
          <span className="family-summary-icon"><CalendarDays size={19} /></span>
          <div><small>UPCOMING VISIT</small><strong>{upcomingVisit ? new Date(`${upcomingVisit.visitDate}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'No visit scheduled'}</strong><span>{upcomingVisit ? `${upcomingVisit.visitTime} · ${visitStatus(upcomingVisit.status)}` : 'Book a time to visit'}</span></div>
        </article>
        <article className="family-summary-card">
          <span className="family-summary-icon"><Bell size={19} /></span>
          <div><small>VISIT REQUESTS</small><strong>{visits.length}</strong><span>For your linked resident</span></div>
        </article>
      </section>

      <section className="family-dashboard-columns">
        <article className="family-panel family-resident-card">
          <div className="family-panel-heading">
            <div><span className="family-eyebrow">RESIDENT SUMMARY</span><h3>{familyDemoProfile.resident}</h3></div>
            <span className="family-resident-mark"><HeartPulse size={22} /></span>
          </div>
          <div className="family-resident-details">
            <div><span>Room</span><strong>{familyDemoProfile.residentRoom}</strong></div>
            <div><span>Age</span><strong>{familyDemoProfile.residentAge} years</strong></div>
            <div><span>Relationship</span><strong>{familyDemoProfile.relationship}</strong></div>
          </div>
          <p>Updates shown here are limited to information marked for family sharing.</p>
          <button type="button" className="family-text-button" onClick={() => onNavigate('Resident Updates')}>View resident updates <ArrowRight size={15} /></button>
        </article>

        <article className="family-panel">
          <div className="family-panel-heading">
            <div><span className="family-eyebrow">FAMILY-SHARED</span><h3>Recent updates</h3></div>
            <button type="button" className="family-link-button" onClick={() => onNavigate('Resident Updates')}>View all</button>
          </div>
          <div className="family-update-list">
            {shareableUpdates.slice(0, 2).map(update => (
              <div className="family-update-item" key={update.title}>
                <span className="family-update-dot" />
                <div><small>{new Date(`${update.date}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} · {update.category}</small><strong>{update.title}</strong><p>{update.detail}</p></div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="family-panel family-next-visit">
        <div className="family-panel-heading">
          <div><span className="family-eyebrow">VISIT PLANNING</span><h3>{upcomingVisit ? 'Your next visit' : 'Plan your next visit'}</h3></div>
          <button type="button" className="family-text-button" onClick={() => onNavigate('My Visits')}>My visits <ArrowRight size={15} /></button>
        </div>
        {upcomingVisit ? (
          <div className="family-next-visit-row">
            <div className="family-next-date"><strong>{new Date(`${upcomingVisit.visitDate}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit' })}</strong><span>{new Date(`${upcomingVisit.visitDate}T00:00:00`).toLocaleDateString('en-GB', { month: 'short' })}</span></div>
            <div><strong>{upcomingVisit.visitTime}</strong><span>{upcomingVisit.purpose}</span></div>
            <span className={`family-status family-status-${visitStatus(upcomingVisit.status).toLowerCase()}`}>{visitStatus(upcomingVisit.status)}</span>
          </div>
        ) : (
          <p className="family-empty-copy">You do not have an upcoming visit. Book a visit to spend time with {familyDemoProfile.resident}.</p>
        )}
      </section>
    </div>
  )
}
