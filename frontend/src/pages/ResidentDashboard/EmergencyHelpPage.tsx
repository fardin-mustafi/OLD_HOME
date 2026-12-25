import { useState } from 'react'
import { CheckCircle2, Clock3, MapPin, Phone, Siren, X } from 'lucide-react'

import { residentDemoProfile } from './residentDemoData'
import {
  createResidentEmergencyRecord,
  readEmergencyRecords,
  readResidentContact,
  saveEmergencyRecords
} from './residentStorage'
import './EmergencyHelpPage.css'

export default function EmergencyHelpPage() {
  const [requests, setRequests] = useState(() => readEmergencyRecords())
  const [contact] = useState(readResidentContact)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const residentRequests = requests
    .filter(request => request.resident === residentDemoProfile.name)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))

  const sendRequest = () => {
    try {
      const request = createResidentEmergencyRecord(requests)
      const updated = [request, ...requests]
      saveEmergencyRecords(updated)
      setRequests(updated)
      setConfirmOpen(false)
      setSuccess(`Your help request was recorded at ${request.time}. A staff member should respond soon.`)
      setError('')
    } catch (saveError) {
      console.error('Unable to save the resident emergency request.', saveError)
      setError('Your request could not be recorded. Please call or alert a staff member directly now.')
    }
  }

  return (
    <div className="resident-emergency-page">
      <div className="resident-page-heading">
        <div><span className="resident-kicker">HELP & SAFETY</span><h2>Emergency help</h2><p>Use this if you need urgent assistance from the care team.</p></div>
      </div>
      <section className="resident-sos-card">
        <div className="resident-sos-icon"><Siren size={40} /></div>
        <h3>Do you need urgent help?</h3>
        <p>Press the button below to record a request for a staff member to assist you.</p>
        <button type="button" className="resident-sos-button" onClick={() => { setConfirmOpen(true); setError(''); setSuccess('') }}>
          <Siren size={23} /> Ask for Emergency Help
        </button>
        <div className="resident-sos-location"><MapPin size={16} /><span>Your location: Room {residentDemoProfile.room}</span></div>
        <p className="resident-sos-disclaimer">This demo saves your request to the care dashboard. It does not call emergency services or notify staff automatically. If you are in immediate danger, call your local emergency number or get a staff member now.</p>
      </section>

      {success && <div className="resident-request-success" role="status"><CheckCircle2 size={20} /><span>{success}</span></div>}
      {error && <div className="resident-request-error" role="alert">{error}</div>}

      <section className="resident-recent-requests">
        <div className="resident-recent-heading"><div><span className="resident-kicker">REQUEST HISTORY</span><h3>Your recent requests</h3></div><span>{residentRequests.length} total</span></div>
        {residentRequests.length > 0 ? (
          <div className="resident-request-list">
            {residentRequests.map(request => (
              <article className="resident-request-row" key={`${request.id}-${request.date}-${request.time}`}>
                <span className="resident-request-icon"><Siren size={19} /></span>
                <div className="resident-request-copy"><strong>Emergency help request</strong><span>{request.date} at {request.time} · Room {request.room}</span></div>
                <span className={`resident-request-status resident-request-${request.status.toLowerCase()}`}><span />{request.status}</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="resident-request-empty"><Clock3 size={24} /><p>You haven’t made an emergency help request.</p></div>
        )}
      </section>

      <a className="resident-emergency-call" href={`tel:${contact.emergencyContactPhone}`}>
        <Phone size={18} /><span>Call emergency contact</span><strong>{contact.emergencyContactPhone}</strong>
      </a>

      {confirmOpen && (
        <div className="resident-confirm-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setConfirmOpen(false) }}>
          <section className="resident-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="resident-confirm-title">
            <button type="button" className="resident-confirm-close" aria-label="Close confirmation" onClick={() => setConfirmOpen(false)}><X size={20} /></button>
            <span className="resident-confirm-icon"><Siren size={28} /></span>
            <h3 id="resident-confirm-title">Ask the care team for help?</h3>
            <p>This will record an urgent request for Room {residentDemoProfile.room}. Please only continue if you need help.</p>
            {error && <p className="resident-request-error" role="alert">{error}</p>}
            <div className="resident-confirm-actions">
              <button type="button" className="resident-confirm-cancel" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button type="button" className="resident-confirm-send" onClick={sendRequest}><Siren size={17} />Yes, request help</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
