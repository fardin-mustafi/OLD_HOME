import { useState, type FormEvent } from 'react'
import { CalendarDays, Plus, Utensils } from 'lucide-react'
import './KitchenMealPlanning.css'
import KitchenModal from './KitchenModal'

type MealPlan = [string, string, string, string]

const initialPlans: MealPlan[] = [
  ['Monday', 'Oatmeal & Egg', 'Rice, Fish & Vegetables', 'Khichuri & Chicken'],
  ['Tuesday', 'Bread, Banana & Milk', 'Chicken Curry & Rice', 'Soup & Salad'],
  ['Wednesday', 'Porridge & Fruit', 'Vegetable Rice & Dal', 'Fish, Rice & Vegetables']
]

export default function KitchenMealPlanning() {
  const [plans, setPlans] = useState(initialPlans)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<MealPlan>(['', '', '', ''])

  const savePlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPlans(current => [...current, form])
    setForm(['', '', '', ''])
    setShowForm(false)
  }

  return (
    <div className="kp-page">
      <div className="kp-heading">
        <div><span>KITCHEN PLANNING</span><h1>Meal Planning</h1><p>Plan nutritious meals for the week.</p></div>
        <button type="button" onClick={() => setShowForm(true)}><Plus size={16} />Add Meal Plan</button>
      </div>
      <div className="kp-week-card">
        <div className="kp-card-title"><div><CalendarDays size={20}/><h3>Weekly Meal Plan</h3></div><strong>This Week</strong></div>
        <div className="kp-table"><div className="kp-table-head"><span>Day</span><span>Breakfast</span><span>Lunch</span><span>Dinner</span></div>
          {plans.map((row, index) => <div className="kp-table-row" key={`${row[0]}-${index}`}>{row.map((cell, i) => <span key={`${i}-${cell}`}>{i === 0 ? <b>{cell}</b> : <><Utensils size={14}/>{cell}</>}</span>)}</div>)}
        </div>
      </div>
      {showForm && (
        <KitchenModal title="Add Meal Plan" section="WEEKLY MENU" onClose={() => setShowForm(false)}>
          <form onSubmit={savePlan}>
            <div className="km-form-grid">
              <label>Day *<select required value={form[0]} onChange={event => setForm([event.target.value, form[1], form[2], form[3]])}><option value="">Select day</option>{['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(day => <option key={day}>{day}</option>)}</select></label>
              <label>Breakfast *<input required value={form[1]} onChange={event => setForm([form[0], event.target.value, form[2], form[3]])} placeholder="Add breakfast"/></label>
              <label>Lunch *<input required value={form[2]} onChange={event => setForm([form[0], form[1], event.target.value, form[3]])} placeholder="Add lunch"/></label>
              <label>Dinner *<input required value={form[3]} onChange={event => setForm([form[0], form[1], form[2], event.target.value])} placeholder="Add dinner"/></label>
            </div>
            <div className="km-modal-actions"><button type="button" className="km-cancel" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="km-submit"><Plus size={16}/>Add Plan</button></div>
          </form>
        </KitchenModal>
      )}
    </div>
  )
}
