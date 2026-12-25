import { useMemo } from 'react'
import { Activity, AlarmClock, CalendarDays, MapPin, Pill, UserRound } from 'lucide-react'

import {
  residentMockActivities,
  residentMockAppointments,
  residentMockMedicines
} from './residentDemoData'
import './RemindersPage.css'

interface Props { query: string }

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })
}

export default function RemindersPage({ query }: Props) {
  const search = query.trim().toLowerCase()
  const today = localToday()
  const medicines = useMemo(() => residentMockMedicines
    .filter(item => !search || `${item.name} ${item.dose} ${item.instruction}`.toLowerCase().includes(search))
    .sort((a, b) => a.time.localeCompare(b.time)), [search])
  const appointments = useMemo(() => residentMockAppointments
    .filter(item => item.date >= today)
    .filter(item => !search || `${item.title} ${item.location} ${item.contact} ${item.date}`.toLowerCase().includes(search))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [search, today])
  const activities = useMemo(() => residentMockActivities
    .filter(item => !search || `${item.title} ${item.time} ${item.location}`.toLowerCase().includes(search))
    .sort((a, b) => a.time.localeCompare(b.time)), [search])

  return (
    <div className="resident-reminders-page">
      <div className="resident-page-heading">
        <div><span className="resident-kicker">YOUR DAILY PLAN</span><h2>Reminders & activities</h2><p>Keep track of medicines, appointments and activities planned for you.</p></div>
      </div>
      <section className="resident-reminder-section">
        <div className="resident-reminder-heading"><span className="resident-reminder-heading-icon resident-pill-color"><Pill size={21} /></span><div><h3>Medicine reminders</h3><p>Follow the instructions given by your care team.</p></div></div>
        <div className="resident-reminder-list">
          {medicines.map(medicine => (
            <article className="resident-reminder-row" key={medicine.id}>
              <span className="resident-reminder-time"><AlarmClock size={17} />{medicine.time}</span>
              <div className="resident-reminder-main"><strong>{medicine.name}</strong><span>{medicine.dose}</span><small>{medicine.instruction}</small></div>
              <span className="resident-reminder-badge">Reminder</span>
            </article>
          ))}
          {medicines.length === 0 && <p className="resident-empty">No medicine reminders match your search.</p>}
        </div>
        <p className="resident-disclaimer">This is a reminder only. Take medicine as directed by your doctor or care team.</p>
      </section>

      <section className="resident-reminder-section">
        <div className="resident-reminder-heading"><span className="resident-reminder-heading-icon resident-calendar-color"><CalendarDays size={21} /></span><div><h3>Upcoming appointments</h3><p>Ask a staff member if you need help getting there.</p></div></div>
        <div className="resident-appointment-list">
          {appointments.map(appointment => (
            <article className="resident-appointment-row" key={appointment.id}>
              <div className="resident-appointment-date-tile"><strong>{new Date(`${appointment.date}T00:00:00`).getDate()}</strong><span>{new Date(`${appointment.date}T00:00:00`).toLocaleDateString('en-GB', { month: 'short' })}</span></div>
              <div className="resident-appointment-row-content"><strong>{appointment.title}</strong><span><AlarmClock size={15} />{formatDate(appointment.date)} · {appointment.time}</span><span><MapPin size={15} />{appointment.location}</span><span><UserRound size={15} />{appointment.contact}</span></div>
            </article>
          ))}
          {appointments.length === 0 && <p className="resident-empty">There are no upcoming appointments matching your search.</p>}
        </div>
      </section>

      <section className="resident-reminder-section">
        <div className="resident-reminder-heading"><span className="resident-reminder-heading-icon resident-activity-color"><Activity size={21} /></span><div><h3>Daily activities</h3><p>Join in whenever you feel comfortable.</p></div></div>
        <div className="resident-activity-list">
          {activities.map(activity => (
            <article className="resident-activity-row" key={activity.id}>
              <span className="resident-activity-time">{activity.time}</span>
              <div><strong>{activity.title}</strong><span><MapPin size={15} />{activity.location}</span></div>
            </article>
          ))}
          {activities.length === 0 && <p className="resident-empty">No activities match your search.</p>}
        </div>
      </section>
    </div>
  )
}
