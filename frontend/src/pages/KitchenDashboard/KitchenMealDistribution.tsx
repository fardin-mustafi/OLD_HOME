import { useMemo, useState } from 'react'
import { Users, CheckCircle2, Clock } from 'lucide-react'
import {
  readMealSelections,
  saveMealSelections,
  type MealSelection
} from '../ResidentDashboard/residentStorage'
import KitchenModal from './KitchenModal'
import './KitchenMealDistribution.css'

interface MealRound {
  meal: string
  total: number
  delivered: number
  status: 'Completed' | 'In Progress' | 'Upcoming'
}

const initialRounds: MealRound[] = [
  { meal: 'Breakfast', total: 45, delivered: 38, status: 'In Progress' },
  { meal: 'Lunch', total: 52, delivered: 14, status: 'In Progress' },
  { meal: 'Dinner', total: 48, delivered: 0, status: 'Upcoming' }
]

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function KitchenMealDistribution() {
  const [rounds, setRounds] = useState<MealRound[]>(initialRounds)
  const [selectedMeal, setSelectedMeal] = useState<string | null>(null)
  const [selections, setSelections] = useState<MealSelection[]>(readMealSelections)
  const [requestError, setRequestError] = useState('')

  const deliveredToday = useMemo(() => rounds.reduce((sum, round) => sum + round.delivered, 0), [rounds])
  const pending = useMemo(() => rounds.reduce((sum, round) => sum + round.total - round.delivered, 0), [rounds])
  const selectedRound = rounds.find(round => round.meal === selectedMeal)
  const today = localToday()
  const todaysSelections = useMemo(
    () => selections.filter(selection => selection.date === today),
    [selections, today]
  )

  const updateSelectionStatus = (selection: MealSelection) => {
    const status: MealSelection['status'] = selection.status === 'Pending' ? 'Confirmed' : 'Served'
    const updated = selections.map(item =>
      item.id === selection.id ? { ...item, status } : item
    )
    try {
      saveMealSelections(updated)
      setSelections(updated)
      setRequestError('')
    } catch (error) {
      console.error('Unable to update the resident meal request.', error)
      setRequestError('The meal request could not be updated. Please try again.')
    }
  }

  const markDelivered = () => {
    if (!selectedMeal) return
    setRounds(current => current.map(round => {
      if (round.meal !== selectedMeal || round.delivered >= round.total) return round
      const delivered = round.delivered + 1
      return { ...round, delivered, status: delivered === round.total ? 'Completed' : 'In Progress' }
    }))
  }

  return (
    <div className="kmd-page">
      <div className="kmd-heading"><div><span>RESIDENT SERVICE</span><h1>Meal Distribution</h1><p>Record meal delivery across resident rooms.</p></div></div>
      <div className="kmd-stats">
        {[
          { label: 'Residents', value: '65', Icon: Users },
          { label: 'Delivered Today', value: String(deliveredToday), Icon: CheckCircle2 },
          { label: 'Pending', value: String(pending), Icon: Clock }
        ].map(({ label, value, Icon }) =>
          <div key={label}><span>{label}</span><Icon size={20}/><strong>{value}</strong></div>
        )}
      </div>
      <section className="kmd-card">
        <h3>Today's Distribution</h3>
        {rounds.map(round => (
          <div className="kmd-row" key={round.meal}>
            <div className="kmd-icon"><Users size={19}/></div>
            <div><strong>{round.meal}</strong><span>{round.delivered} of {round.total} residents</span></div>
            <b className={round.status.toLowerCase().replace(' ', '-')}>{round.status}</b>
            <button type="button" onClick={() => setSelectedMeal(round.meal)}>Manage</button>
          </div>
        ))}
      </section>
      <section className="kmd-requests-card" aria-labelledby="kmd-requests-title">
        <div className="kmd-requests-heading">
          <div>
            <h3 id="kmd-requests-title">Resident Meal Choices & Requests</h3>
            <p>Meal selections and special instructions shared from Resident Dashboard.</p>
          </div>
          <span>{todaysSelections.length} today</span>
        </div>
        {requestError && <p className="kmd-request-error" role="alert">{requestError}</p>}
        {todaysSelections.length > 0 ? (
          <div className="kmd-request-list">
            {todaysSelections.map(selection => (
              <article className="kmd-request-row" key={selection.id}>
                <div className="kmd-request-main">
                  <strong>{selection.resident}</strong>
                  <span>{selection.mealType} · {selection.mealName}</span>
                </div>
                <div className="kmd-request-details">
                  <span><b>Request:</b> {selection.specialRequest || 'None'}</span>
                  <span><b>Allergy:</b> {selection.allergy || 'None'}</span>
                </div>
                <span className={`kmd-request-status ${selection.status.toLowerCase()}`}>
                  {selection.status}
                </span>
                {selection.status !== 'Served' && (
                  <button
                    type="button"
                    onClick={() => updateSelectionStatus(selection)}
                    aria-label={`${selection.status === 'Pending' ? 'Confirm' : 'Mark served'} ${selection.resident}'s ${selection.mealType} meal`}
                  >
                    {selection.status === 'Pending' ? 'Confirm' : 'Mark Served'}
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="kmd-requests-empty">No resident meal choices have been submitted for today.</p>
        )}
      </section>
      {selectedRound && (
        <KitchenModal title={`${selectedRound.meal} Distribution`} section="RESIDENT MEAL SERVICE" onClose={() => setSelectedMeal(null)}>
          <div className="km-view-grid">
            <div className="km-view-item"><span>Residents</span><strong>{selectedRound.total}</strong></div>
            <div className="km-view-item"><span>Meals Delivered</span><strong>{selectedRound.delivered}</strong></div>
            <div className="km-view-item"><span>Remaining</span><strong>{selectedRound.total - selectedRound.delivered}</strong></div>
            <div className="km-view-item"><span>Status</span><strong>{selectedRound.status}</strong></div>
          </div>
          <div className="km-modal-actions">
            <button type="button" className="km-cancel" onClick={() => setSelectedMeal(null)}>Close</button>
            <button type="button" className="km-submit" disabled={selectedRound.delivered >= selectedRound.total} onClick={markDelivered}>Mark One Delivered</button>
          </div>
        </KitchenModal>
      )}
    </div>
  )
}
