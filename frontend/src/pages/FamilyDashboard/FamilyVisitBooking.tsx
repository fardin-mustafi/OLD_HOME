import { useState, type FormEvent } from 'react'
import { CalendarPlus, CheckCircle2 } from 'lucide-react'
import { familyDemoProfile } from './familyDemoProfile'
import { readVisitorRecords, saveVisitorRecords } from './familyVisitStorage'
import { VISITOR_KEY, type Visitor } from '../AdminDashboard/visitorData'
import './FamilyVisitBooking.css'

interface Props {
  onBooked: (visits: Visitor[]) => void
}

function localToday() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export default function FamilyVisitBooking({ onBooked }: Props) {
  const [visitDate, setVisitDate] = useState('')
  const [visitTime, setVisitTime] = useState('')
  const [purpose, setPurpose] = useState('Family visit')
  const [customPurpose, setCustomPurpose] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submitBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setError('')

    if (visitDate < localToday()) {
      setError('Choose today or a future date for your visit.')
      return
    }

    const records = readVisitorRecords()
    const nextId = records.reduce((largest, record) => Math.max(largest, record.id), 0) + 1
    const booking: Visitor = {
      id: nextId,
      visitorId: `VIS-${String(nextId).padStart(3, '0')}`,
      name: familyDemoProfile.name,
      email: familyDemoProfile.email,
      phone: familyDemoProfile.phone,
      resident: familyDemoProfile.resident,
      relationship: familyDemoProfile.relationship,
      visitDate,
      visitTime,
      purpose: (purpose === 'Other' ? customPurpose : purpose).trim(),
      status: 'Pending',
    }

    try {
      const updatedRecords = [...records, booking]
      saveVisitorRecords(updatedRecords)
      onBooked(updatedRecords)
      setVisitDate('')
      setVisitTime('')
      setPurpose('Family visit')
      setCustomPurpose('')
      setMessage('Your visit request has been sent to the care team.')
      window.dispatchEvent(new StorageEvent('storage', { key: VISITOR_KEY, newValue: JSON.stringify(updatedRecords) }))
    } catch (saveError) {
      console.error('Unable to save the family visit request.', saveError)
      setError('Your visit request could not be saved. Please try again.')
    }
  }

  return (
    <div className="family-booking-page">
      <div className="family-page-intro">
        <div><span className="family-eyebrow">VISIT BOOKING</span><h2>Request a visit</h2><p>Choose a convenient time to visit your linked resident.</p></div>
      </div>
      <div className="family-booking-layout">
        <form className="family-booking-form" onSubmit={submitBooking}>
          <div className="family-booking-heading"><span className="family-booking-icon"><CalendarPlus size={19} /></span><div><h3>Visit details</h3><p>Requests are sent for staff approval.</p></div></div>
          <label className="family-form-field">Resident<input value={`${familyDemoProfile.resident} · Room ${familyDemoProfile.residentRoom}`} readOnly /></label>
          <div className="family-form-row">
            <label className="family-form-field">Visit date<input type="date" min={localToday()} value={visitDate} onChange={event => setVisitDate(event.target.value)} required /></label>
            <label className="family-form-field">Preferred time<input type="time" value={visitTime} onChange={event => setVisitTime(event.target.value)} required /></label>
          </div>
          <label className="family-form-field">Purpose of visit
            <select value={purpose} onChange={event => setPurpose(event.target.value)} required>
              <option>Family visit</option>
              <option>Celebration</option>
              <option>Personal visit</option>
              <option>Other</option>
            </select>
          </label>
          {purpose === 'Other' && <label className="family-form-field">Please describe<input value={customPurpose} onChange={event => setCustomPurpose(event.target.value)} placeholder="Briefly describe your visit" required /></label>}
          {error && <p className="family-form-error" role="alert">{error}</p>}
          {message && <p className="family-form-success" role="status"><CheckCircle2 size={16} />{message}</p>}
          <button type="submit" className="family-primary-button"><CalendarPlus size={16} /> Submit request</button>
        </form>

        <aside className="family-booking-info">
          <span className="family-eyebrow">PLEASE NOTE</span>
          <h3>What happens next?</h3>
          <p>Your request will appear in My Visits as Pending while the care team reviews the date and time.</p>
          <div><strong>Linked resident</strong><span>{familyDemoProfile.resident}</span><small>Room {familyDemoProfile.residentRoom}</small></div>
          <div><strong>Requesting as</strong><span>{familyDemoProfile.name}</span><small>{familyDemoProfile.relationship}</small></div>
        </aside>
      </div>
    </div>
  )
}
