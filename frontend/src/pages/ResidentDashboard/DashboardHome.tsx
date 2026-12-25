import { useMemo, useState } from 'react'
import {
  AlarmClock,
  CalendarDays,
  CheckCircle2,
  HeartPulse,
  Siren,
  Smile,
  Utensils
} from 'lucide-react'

import {
  residentDemoMeals,
  residentDemoProfile,
  residentMockAppointments,
  residentMockMedicines
} from './residentDemoData'
import {
  readMealSelections,
  readMoodCheckins,
  readResidentMeals,
  saveDailyMood,
  saveMoodCheckins,
  type ResidentMood
} from './residentStorage'
import './DashboardHome.css'

interface Props {
  query: string
  onNavigate: (page: string) => void
}

const moods: ResidentMood[] = ['Good', 'Okay', 'Tired', 'Unwell']

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function DashboardHome({ query, onNavigate }: Props) {
  const [meals] = useState(() => readResidentMeals(residentDemoMeals))
  const [selections] = useState(readMealSelections)
  const [moodCheckins, setMoodCheckins] = useState(readMoodCheckins)
  const [error, setError] = useState('')
  const today = localToday()
  const search = query.trim().toLowerCase()

  const todaysMeals = useMemo(() => meals
    .filter(meal => meal.date === today)
    .filter(meal => !search || `${meal.name} ${meal.type}`.toLowerCase().includes(search))
    .sort((a, b) => a.time.localeCompare(b.time)),
  [meals, today, search])

  const nextMeal = meals
    .filter(meal => meal.date === today && meal.status !== 'Served')
    .sort((a, b) => a.time.localeCompare(b.time))
    .find(meal => meal.time >= new Date().toTimeString().slice(0, 5)) ??
    meals.find(meal => meal.date === today && meal.status !== 'Served')

  const nextMedicine = residentMockMedicines.find(medicine =>
    medicine.time >= new Date().toTimeString().slice(0, 5)
  ) ?? residentMockMedicines[0]
  const nextAppointment = residentMockAppointments
    .filter(appointment => appointment.date >= today)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0]
  const todayMood = moodCheckins.find(item => item.resident === residentDemoProfile.name && item.date === today)
  const selectedMeal = nextMeal && selections.find(selection =>
    selection.resident === residentDemoProfile.name &&
    selection.date === today &&
    selection.mealType === nextMeal.type
  )

  const recordMood = (mood: ResidentMood) => {
    try {
      const updated = saveDailyMood(moodCheckins, mood)
      saveMoodCheckins(updated)
      setMoodCheckins(updated)
      setError('')
    } catch (saveError) {
      console.error('Unable to save the resident mood check-in.', saveError)
      setError('Your mood check-in could not be saved right now.')
    }
  }

  return (
    <div className="resident-home-page">
      <div className="resident-welcome">
        <div>
          <span className="resident-kicker">YOUR DAILY CARE</span>
          <h2>Hello, {residentDemoProfile.name.split(' ')[0]}</h2>
          <p>Welcome back. Here are the things planned for you today.</p>
        </div>
        <div className="resident-welcome-mark"><HeartPulse size={28} /><span>Room {residentDemoProfile.room}</span></div>
      </div>

      <section className="resident-summary-grid">
        <article className="resident-summary-card">
          <span className="resident-summary-icon resident-meal-icon"><Utensils size={23} /></span>
          <div><small>NEXT MEAL</small><strong>{selectedMeal?.mealName ?? nextMeal?.name ?? 'Menu to be planned'}</strong><span>{nextMeal ? `${nextMeal.type} · ${nextMeal.time}` : 'Check Meals for today’s menu'}</span></div>
        </article>
        <article className="resident-summary-card">
          <span className="resident-summary-icon resident-medicine-icon"><AlarmClock size={23} /></span>
          <div><small>NEXT MEDICINE</small><strong>{nextMedicine?.name ?? 'No medicine reminder'}</strong><span>{nextMedicine ? `${nextMedicine.time} · ${nextMedicine.dose}` : 'You are all caught up'}</span></div>
        </article>
        <article className="resident-summary-card">
          <span className="resident-summary-icon resident-appointment-icon"><CalendarDays size={23} /></span>
          <div><small>NEXT APPOINTMENT</small><strong>{nextAppointment?.title ?? 'No appointment scheduled'}</strong><span>{nextAppointment ? `${formatDate(nextAppointment.date)} · ${nextAppointment.time}` : 'Check again later'}</span></div>
        </article>
      </section>

      <section className="resident-home-columns">
        <div className="resident-card resident-todays-meals">
          <div className="resident-card-heading">
            <div><span className="resident-kicker">TODAY’S MENU</span><h3>Meals for today</h3></div>
            <button type="button" className="resident-text-button" onClick={() => onNavigate('Meals')}>Choose a meal</button>
          </div>
          <div className="resident-meal-list">
            {todaysMeals.map(meal => {
              const choice = selections.find(item =>
                item.resident === residentDemoProfile.name &&
                item.date === today &&
                item.mealType === meal.type
              )
              return (
                <div className="resident-meal-row" key={meal.id}>
                  <span className="resident-meal-time">{meal.time}</span>
                  <div><strong>{choice?.mealName ?? meal.name}</strong><span>{meal.type}{choice ? ` · Request ${choice.status.toLowerCase()}` : ''}</span></div>
                  <span className={`resident-meal-status resident-meal-status-${meal.status.toLowerCase()}`}>{meal.status}</span>
                </div>
              )
            })}
            {todaysMeals.length === 0 && <p className="resident-empty">No meals match your search. Choose Meals to see today’s menu.</p>}
          </div>
        </div>

        <div className="resident-card resident-next-appointment">
          <div className="resident-card-heading">
            <div><span className="resident-kicker">COMING UP</span><h3>Your next appointment</h3></div>
            <CalendarDays size={23} />
          </div>
          {nextAppointment ? (
            <div className="resident-appointment-detail">
              <span className="resident-appointment-date">{formatDate(nextAppointment.date)}</span>
              <strong>{nextAppointment.title}</strong>
              <span>{nextAppointment.time} · {nextAppointment.location}</span>
              <small>Please ask a staff member if you need help getting there.</small>
            </div>
          ) : <p className="resident-empty">There are no upcoming appointments.</p>}
          <button type="button" className="resident-text-button" onClick={() => onNavigate('Reminders')}>See all reminders</button>
        </div>
      </section>

      <section className="resident-mood-card">
        <div className="resident-mood-title"><span className="resident-mood-icon"><Smile size={23} /></span><div><h3>How are you feeling today?</h3><p>Your answer is saved for today and can be changed later.</p></div></div>
        <div className="resident-mood-options">
          {moods.map(mood => (
            <button type="button" key={mood} className={todayMood?.mood === mood ? 'resident-mood-selected' : ''} aria-pressed={todayMood?.mood === mood} onClick={() => recordMood(mood)}>
              {mood === 'Good' ? '😊' : mood === 'Okay' ? '🙂' : mood === 'Tired' ? '😴' : '🤒'}<span>{mood}</span>
            </button>
          ))}
        </div>
        {todayMood && <p className="resident-mood-saved"><CheckCircle2 size={16} />You checked in as “{todayMood.mood}” today.</p>}
        {error && <p className="resident-error" role="alert">{error}</p>}
      </section>

      <section className="resident-emergency-banner">
        <div><span className="resident-emergency-symbol"><Siren size={24} /></span><div><strong>Need help right now?</strong><span>Ask for help from the care team at any time.</span></div></div>
        <button type="button" onClick={() => onNavigate('Emergency Help')}>Get Emergency Help</button>
      </section>
    </div>
  )
}
