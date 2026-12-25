import { useMemo, useState } from 'react'
import { HeartPulse, AlertCircle, Search } from 'lucide-react'
import KitchenModal from './KitchenModal'
import './KitchenDietaryRequirements.css'

interface DietaryRecord {
  name: string
  requirement: string
  room: string
}

const residents: DietaryRecord[] = [
  { name: 'Abdul Karim', requirement: 'Low sodium', room: 'A-101' },
  { name: 'Fatema Begum', requirement: 'Diabetic', room: 'A-102' },
  { name: 'Rahima Khatun', requirement: 'Gluten free', room: 'B-204' },
  { name: 'Shafiq Ahmed', requirement: 'Soft diet', room: 'C-301' }
]

export default function KitchenDietaryRequirements() {
  const [query, setQuery] = useState('')
  const [viewing, setViewing] = useState<DietaryRecord | null>(null)

  const visibleResidents = useMemo(() =>
    residents.filter(resident =>
      `${resident.name} ${resident.requirement} ${resident.room}`
        .toLowerCase()
        .includes(query.toLowerCase().trim())
    ), [query])

  return (
    <div className="kd-page">
      <div className="kd-heading">
        <div><span>RESIDENT NUTRITION</span><h1>Dietary Requirements</h1><p>Review special resident dietary needs.</p></div>
        <label><Search size={16}/><input placeholder="Search resident" value={query} onChange={event => setQuery(event.target.value)}/></label>
      </div>
      <section className="kd-card">
        <div className="kd-card-head"><div><HeartPulse size={20}/><h3>Special Requirements</h3></div><b>8 Residents</b></div>
        {visibleResidents.map(resident => (
          <div className="kd-row" key={resident.name}>
            <div className="kd-avatar">{resident.name[0]}</div>
            <div className="kd-info"><strong>{resident.name}</strong><span>Room {resident.room}</span></div>
            <div className="kd-type"><AlertCircle size={15}/>{resident.requirement}</div>
            <button type="button" onClick={() => setViewing(resident)}>View Plan</button>
          </div>
        ))}
        {visibleResidents.length === 0 && <p className="kd-empty">No residents match your search.</p>}
      </section>
      {viewing && (
        <KitchenModal title="Dietary Plan" section="RESIDENT NUTRITION" onClose={() => setViewing(null)}>
          <div className="km-view-grid">
            <div className="km-view-item"><span>Resident</span><strong>{viewing.name}</strong></div>
            <div className="km-view-item"><span>Room</span><strong>{viewing.room}</strong></div>
            <div className="km-view-item km-full-field"><span>Dietary Requirement</span><strong>{viewing.requirement}</strong></div>
          </div>
          <div className="km-modal-actions"><button type="button" className="km-cancel" onClick={() => setViewing(null)}>Close</button></div>
        </KitchenModal>
      )}
    </div>
  )
}
