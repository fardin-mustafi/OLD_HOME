import { useMemo, useState, type FormEvent } from 'react'
import { Plus, Utensils, Search } from 'lucide-react'
import {
  residentDemoMeals,
  type ResidentMeal,
  type ResidentMealType
} from '../ResidentDashboard/residentDemoData'
import {
  isMealChoiceType,
  readResidentMeals,
  saveResidentMeals
} from '../ResidentDashboard/residentStorage'
import KitchenModal from './KitchenModal'
import './KitchenFoodMenu.css'

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const defaultMealTimes: Record<ResidentMealType, string> = {
  Breakfast: '08:00',
  Lunch: '13:00',
  Dinner: '19:00',
  Snacks: '16:00'
}

export default function KitchenFoodMenu() {
  const [meals, setMeals] = useState<ResidentMeal[]>(() => readResidentMeals(residentDemoMeals))
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<{
    name: string
    category: ResidentMealType
    residents: string
  }>({ name: '', category: 'Breakfast', residents: '0' })
  const [error, setError] = useState('')

  const visibleMeals = useMemo(() =>
    meals.filter(meal =>
      `${meal.name} ${meal.type}`.toLowerCase().includes(query.toLowerCase().trim())
    ), [meals, query])

  const persistMeals = (updatedMeals: ResidentMeal[]) => {
    try {
      saveResidentMeals(updatedMeals)
      setMeals(updatedMeals)
      setError('')
      return true
    } catch (saveError) {
      console.error('Unable to save the kitchen meal menu.', saveError)
      setError('The menu could not be saved. Please try again.')
      return false
    }
  }

  const addMeal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextNumber = meals.reduce((max, meal) => {
      const number = Number(meal.mealId.replace('ML-', ''))
      return Number.isNaN(number) ? max : Math.max(max, number)
    }, 0) + 1
    const name = form.name.trim()
    const meal: ResidentMeal = {
      id: Date.now(),
      mealId: `ML-${String(nextNumber).padStart(3, '0')}`,
      name,
      type: form.category,
      date: localToday(),
      time: defaultMealTimes[form.category],
      description: name,
      ingredients: name,
      dietary: 'Regular',
      allergies: 'None',
      servings: Number(form.residents),
      status: 'Planned',
      published: true
    }
    if (!persistMeals([meal, ...meals])) return
    setForm({ name: '', category: 'Breakfast', residents: '0' })
    setShowForm(false)
  }

  const toggleStatus = (id: number) => {
    const updatedMeals = meals.map(meal =>
      meal.id === id
        ? { ...meal, published: meal.published === false }
        : meal
    )
    persistMeals(updatedMeals)
  }

  return (
    <div className="kf-page">
      <div className="kf-heading">
        <div><span>MENU MANAGEMENT</span><h1>Food Menu</h1><p>Create and manage resident menus.</p></div>
        <button type="button" onClick={() => setShowForm(true)}><Plus size={16}/>Add Menu Item</button>
      </div>
      <section className="kf-card">
        <div className="kf-card-head">
          <h3>Menu Items</h3>
          <label><Search size={16}/><input placeholder="Search menu" value={query} onChange={event => setQuery(event.target.value)}/></label>
        </div>
        {error && <p className="kf-feedback" role="alert">{error}</p>}
        <div className="kf-grid">
          {visibleMeals.map(meal => (
            <article key={meal.id}>
              <div className="kf-meal-icon"><Utensils size={22}/></div>
              <h3>{meal.name}</h3>
              <p>{meal.type}</p>
              <div>
                <span>{meal.servings} residents</span>
                <button
                  type="button"
                  className={`kf-status-button ${meal.published === false ? 'draft' : 'active'}`}
                  onClick={() => toggleStatus(meal.id)}
                  aria-label={`Set ${meal.name} ${meal.published === false ? 'active' : 'draft'}`}
                >
                  {meal.published === false ? 'Draft' : 'Active'} · Change
                </button>
              </div>
            </article>
          ))}
          {visibleMeals.length === 0 && <p className="kf-empty">No menu items match your search.</p>}
        </div>
      </section>
      {showForm && (
        <KitchenModal title="Add Menu Item" section="FOOD MENU" onClose={() => setShowForm(false)}>
          <form onSubmit={addMeal}>
            <div className="km-form-grid">
              <label>Menu Item Name *<input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Enter dish name"/></label>
              <label>Meal Category *<select value={form.category} onChange={event => { if (isMealChoiceType(event.target.value)) setForm({ ...form, category: event.target.value }) }}><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snacks</option></select></label>
              <label>Residents *<input type="number" min="0" required value={form.residents} onChange={event => setForm({ ...form, residents: event.target.value })}/></label>
            </div>
            <div className="km-modal-actions"><button type="button" className="km-cancel" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="km-submit"><Plus size={16}/>Add Menu Item</button></div>
          </form>
        </KitchenModal>
      )}
    </div>
  )
}
