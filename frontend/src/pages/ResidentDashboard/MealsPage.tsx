import { useMemo, useState, type FormEvent } from 'react'
import { CheckCircle2, Info, Utensils } from 'lucide-react'

import { residentDemoMeals, residentDemoProfile, type ResidentMealType } from './residentDemoData'
import {
  readMealSelections,
  readResidentMeals,
  saveMealChoice,
  saveMealSelections
} from './residentStorage'
import './MealsPage.css'

interface Props { query: string }

const mealTypes: ResidentMealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks']

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function MealsPage({ query }: Props) {
  const [meals] = useState(() => readResidentMeals(residentDemoMeals))
  const today = localToday()
  const todaysMeals = meals.filter(meal =>
    meal.date === today &&
    meal.status !== 'Served' &&
    meal.published !== false
  )
  const [mealType, setMealType] = useState<ResidentMealType>(todaysMeals[0]?.type ?? 'Breakfast')
  const options = useMemo(() => todaysMeals.filter(meal => meal.type === mealType), [todaysMeals, mealType])
  const [mealName, setMealName] = useState(options[0]?.name ?? '')
  const [specialRequest, setSpecialRequest] = useState('')
  const [allergy, setAllergy] = useState('None')
  const [selections, setSelections] = useState(readMealSelections)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const search = query.trim().toLowerCase()

  const visibleMeals = todaysMeals.filter(meal =>
    !search || `${meal.name} ${meal.type} ${meal.dietary}`.toLowerCase().includes(search)
  )

  const savedChoice = selections.find(selection =>
    selection.resident === residentDemoProfile.name &&
    selection.date === today &&
    selection.mealType === mealType
  )

  const selectMealType = (value: string) => {
    if (value !== 'Breakfast' && value !== 'Lunch' && value !== 'Dinner' && value !== 'Snacks') return
    setMealType(value)
    setMealName(todaysMeals.find(meal => meal.type === value)?.name ?? '')
    setMessage('')
  }

  const submitChoice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!mealName) {
      setError('There is no menu item to select for this meal time.')
      return
    }

    try {
      const updated = saveMealChoice(selections, {
        resident: residentDemoProfile.name,
        date: today,
        mealType,
        mealName,
        specialRequest: specialRequest.trim(),
        allergy: allergy.trim() || 'None'
      })
      saveMealSelections(updated)
      setSelections(updated)
      setMessage('Your meal choice was sent to the kitchen.')
      setError('')
    } catch (saveError) {
      console.error('Unable to save the resident meal choice.', saveError)
      setError('Your meal choice could not be saved right now. Please try again.')
    }
  }

  return (
    <div className="resident-meals-page">
      <div className="resident-page-heading">
        <div><span className="resident-kicker">DAILY MEALS</span><h2>Choose your meal</h2><p>Select a meal and let the kitchen know about any special requests.</p></div>
      </div>
      <div className="resident-meal-notice"><Info size={20} /><span>Your choice and requests are shared with the care team so they can prepare your meal safely.</span></div>
      <div className="resident-meals-layout">
        <form className="resident-meal-form" onSubmit={submitChoice}>
          <div className="resident-form-title"><span><Utensils size={21} /></span><div><h3>Meal preference</h3><p>For {new Date(`${today}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>
          <label className="resident-form-field">Meal time
            <select value={mealType} onChange={event => selectMealType(event.target.value)} disabled={todaysMeals.length === 0}>
              {mealTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label className="resident-form-field">Choose from today’s menu
            <select value={mealName} onChange={event => setMealName(event.target.value)} required disabled={options.length === 0}>
              {options.length === 0 && <option value="">No menu available</option>}
              {options.map(meal => <option key={meal.id} value={meal.name}>{meal.name}</option>)}
            </select>
          </label>
          {mealName && options.find(meal => meal.name === mealName) && (
            <div className="resident-selected-meal">
              <strong>{mealName}</strong>
              <span>{options.find(meal => meal.name === mealName)?.time} · {options.find(meal => meal.name === mealName)?.dietary}</span>
              <small>Menu allergens: {options.find(meal => meal.name === mealName)?.allergies || 'Not listed'}</small>
            </div>
          )}
          <label className="resident-form-field">Special request <span className="resident-optional">(optional)</span>
            <textarea rows={3} value={specialRequest} onChange={event => setSpecialRequest(event.target.value)} placeholder="For example: please make it less spicy." />
          </label>
          <label className="resident-form-field">Allergy information
            <input value={allergy} onChange={event => setAllergy(event.target.value)} placeholder="Type an allergy, or enter None" />
          </label>
          {savedChoice && <p className="resident-saved-choice"><CheckCircle2 size={17} />Current request: {savedChoice.mealName} · {savedChoice.status}</p>}
          {message && <p className="resident-inline-success" role="status"><CheckCircle2 size={17} />{message}</p>}
          {error && <p className="resident-inline-error" role="alert">{error}</p>}
          <button type="submit" className="resident-primary-button" disabled={options.length === 0}>Save Meal Choice</button>
        </form>

        <aside className="resident-menu-card">
          <div className="resident-menu-card-heading"><h3>Today’s menu</h3><span>{visibleMeals.length} choices</span></div>
          <div className="resident-menu-options">
            {visibleMeals.map(meal => (
              <button type="button" key={meal.id} className={meal.name === mealName && meal.type === mealType ? 'resident-menu-option-selected' : ''} onClick={() => { setMealType(meal.type); setMealName(meal.name); setMessage('') }}>
                <span className="resident-menu-option-icon"><Utensils size={19} /></span>
                <span><strong>{meal.name}</strong><small>{meal.type} · {meal.time} · {meal.dietary}</small></span>
                {meal.name === mealName && meal.type === mealType && <CheckCircle2 size={19} />}
              </button>
            ))}
            {visibleMeals.length === 0 && <p className="resident-empty">No menu items are listed for today.</p>}
          </div>
          <p className="resident-menu-reminder">If you are unsure about an ingredient, please ask a staff member.</p>
        </aside>
      </div>
    </div>
  )
}
