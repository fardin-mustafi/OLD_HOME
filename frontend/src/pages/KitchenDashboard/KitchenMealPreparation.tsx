import { useState } from 'react'
import { CheckCircle2, Clock, ChefHat } from 'lucide-react'
import './KitchenMealPreparation.css'

interface PreparationTask {
  name: string
  time: string
  status: 'Completed' | 'In Progress' | 'Pending'
}

const initialTasks: PreparationTask[] = [
  { name: 'Prepare breakfast', time: '07:30 AM', status: 'Completed' },
  { name: 'Prepare lunch', time: '01:00 PM', status: 'In Progress' },
  { name: 'Check dietary meals', time: '12:00 PM', status: 'Pending' },
  { name: 'Prepare dinner', time: '07:00 PM', status: 'Pending' }
]

export default function KitchenMealPreparation() {
  const [tasks, setTasks] = useState(initialTasks)
  const completed = tasks.filter(task => task.status === 'Completed').length
  const toggleTask = (taskName: string) => {
    setTasks(current => current.map(task =>
      task.name === taskName
        ? { ...task, status: task.status === 'Completed' ? 'Pending' : 'Completed' }
        : task
    ))
  }

  return (
    <div className="kpr-page">
      <div className="kpr-heading">
        <div><span>PREPARATION</span><h1>Meal Preparation</h1><p>Track all kitchen preparation tasks.</p></div>
        <div className="kpr-progress"><strong>{Math.round(completed / tasks.length * 100)}%</strong><span>Daily progress</span></div>
      </div>
      <section className="kpr-card">
        <div className="kpr-card-head"><div><ChefHat size={20}/><h3>Today's Preparation Tasks</h3></div></div>
        {tasks.map(task => {
          const done = task.status === 'Completed'
          return (
            <div className="kpr-task" key={task.name}>
              <button type="button" className={done ? 'done' : ''} onClick={() => toggleTask(task.name)} aria-label={`${done ? 'Mark incomplete' : 'Mark complete'}: ${task.name}`}>
                {done ? <CheckCircle2 size={18}/> : <Clock size={18}/>}
              </button>
              <div><strong>{task.name}</strong><span>{task.time}</span></div>
              <b className={task.status.toLowerCase().replace(' ', '-')}>{task.status}</b>
            </div>
          )
        })}
      </section>
    </div>
  )
}
