import { HeartPulse } from 'lucide-react'
import { familyDemoProfile } from './familyDemoProfile'
import './FamilyResidentUpdates.css'

interface ShareableUpdate {
  id: string
  resident: string
  date: string
  category: string
  title: string
  detail: string
  familyShareable: boolean
}

const demoUpdates: ShareableUpdate[] = [
  {
    id: 'update-1',
    resident: 'Mohammad Ali',
    date: '2026-12-20',
    category: 'Daily life',
    title: 'Enjoyed the afternoon garden walk',
    detail: 'Mohammad joined the courtyard walk and spent time with other residents.',
    familyShareable: true,
  },
  {
    id: 'update-2',
    resident: 'Mohammad Ali',
    date: '2026-12-19',
    category: 'Wellbeing',
    title: 'Comfortable and settled today',
    detail: 'He participated in the group activity and had a relaxed afternoon.',
    familyShareable: true,
  },
  {
    id: 'update-3',
    resident: 'Mohammad Ali',
    date: '2026-12-18',
    category: 'Activities',
    title: 'Joined the music session',
    detail: 'Mohammad enjoyed listening to familiar songs with the group.',
    familyShareable: true,
  },
]

export default function FamilyResidentUpdates() {
  const updates = demoUpdates
    .filter(update => update.familyShareable && update.resident === familyDemoProfile.resident)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="family-updates-page">
      <div className="family-page-intro">
        <div><span className="family-eyebrow">RESIDENT UPDATES</span><h2>Updates for {familyDemoProfile.resident}</h2><p>Only updates approved for family sharing are shown here.</p></div>
      </div>
      <div className="family-updates-notice"><HeartPulse size={18} /><span>These notes share day-to-day activities and general wellbeing. Private care records are not shown in this portal.</span></div>
      <section className="family-updates-list">
        {updates.map(update => (
          <article className="family-update-card" key={update.id}>
            <div className="family-update-card-icon"><HeartPulse size={18} /></div>
            <div className="family-update-card-body">
              <div className="family-update-meta"><span>{update.category}</span><time dateTime={update.date}>{new Date(`${update.date}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</time></div>
              <h3>{update.title}</h3>
              <p>{update.detail}</p>
            </div>
          </article>
        ))}
        {updates.length === 0 && <div className="family-empty-state">There are no family-shared updates at this time.</div>}
      </section>
    </div>
  )
}
