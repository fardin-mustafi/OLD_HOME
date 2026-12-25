
import { useState } from 'react'
import {
  Users,
  ClipboardCheck,
  Pill,
  Activity,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  CalendarDays
} from 'lucide-react'

import './NurseOverview.css'

const initialTasks = [
  {
    id: 1,
    title: 'Morning health check',
    resident: 'Abdul Karim',
    room: 'A-101',
    done: true
  },
  {
    id: 2,
    title: 'Blood pressure monitoring',
    resident: 'Fatema Begum',
    room: 'A-102',
    done: false
  },
  {
    id: 3,
    title: 'Afternoon care round',
    resident: 'Mohammad Ali',
    room: 'B-204',
    done: false
  },
  {
    id: 4,
    title: 'Evening health check',
    resident: 'Ayesha Khatun',
    room: 'C-301',
    done: false
  }
]

export default function NurseOverview() {
  const [tasks, setTasks] = useState(initialTasks)

  const completed = tasks.filter(task => task.done).length

  const toggleTask = (id: number) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? { ...task, done: !task.done }
          : task
      )
    )
  }

  const stats = [
    {
      title: 'Assigned Residents',
      value: '24',
      subtitle: 'Residents under your care',
      icon: Users
    },
    {
      title: 'Completed Care Tasks',
      value: `${completed}/${tasks.length}`,
      subtitle: 'Today’s assigned tasks',
      icon: ClipboardCheck
    },
    {
      title: 'Medicine Schedule',
      value: '12',
      subtitle: 'Scheduled doses today',
      icon: Pill
    },
    {
      title: 'Health Observations',
      value: '08',
      subtitle: 'Records updated today',
      icon: Activity
    }
  ]

  return (
    <div className="nurse-overview">

      {/* WELCOME */}

      <div className="nurse-welcome">

        <div>
          <span className="nurse-overview-kicker">
            NURSING CARE OVERVIEW
          </span>

          <h1>
            Good day, Nurse Staff <span>✦</span>
          </h1>

          <p>
            Here is your care summary and assigned activities for today.
          </p>
        </div>

        <div className="nurse-welcome-icon">
          <Activity size={32} />
        </div>

      </div>

      {/* STATISTICS */}

      <div className="nurse-stats-grid">

        {stats.map(item => {
          const Icon = item.icon

          return (
            <div className="nurse-stat-card" key={item.title}>

              <div className="nurse-stat-top">
                <span>{item.title}</span>

                <div className="nurse-stat-icon">
                  <Icon size={21} />
                </div>
              </div>

              <strong>{item.value}</strong>

              <p>{item.subtitle}</p>

            </div>
          )
        })}

      </div>

      {/* MAIN DASHBOARD GRID */}

      <div className="nurse-overview-grid">

        {/* DAILY TASKS */}

        <section className="nurse-overview-panel nurse-tasks-panel">

          <div className="nurse-panel-heading">

            <div>
              <h3>Today's Care Tasks</h3>
              <p>Complete your assigned activities.</p>
            </div>

            <span className="nurse-panel-icon">
              <ClipboardCheck size={19} />
            </span>

          </div>

          {/* PROGRESS */}

          <div className="nurse-task-progress">

            <div className="nurse-progress-info">
              <span>Daily Progress</span>
              <strong>
                {Math.round((completed / tasks.length) * 100)}%
              </strong>
            </div>

            <div className="nurse-progress-track">
              <div
                className="nurse-progress-fill"
                style={{
                  width: `${(completed / tasks.length) * 100}%`
                }}
              />
            </div>

          </div>

          {/* TASK LIST */}

          <div className="nurse-task-list">

            {tasks.map(task => (
              <label
                className={`nurse-task-item ${
                  task.done ? 'completed' : ''
                }`}
                key={task.id}
              >

                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                />

                <span className="nurse-custom-check">
                  {task.done && <CheckCircle2 size={20} />}
                </span>

                <span className="nurse-task-details">
                  <strong>{task.title}</strong>
                  <small>
                    {task.resident} · {task.room}
                  </small>
                </span>

              </label>
            ))}

          </div>

          <div className="nurse-task-footer">
            <span>
              {completed} of {tasks.length} tasks completed
            </span>

            <span>
              {tasks.length - completed} remaining
            </span>
          </div>

        </section>

        {/* RIGHT SIDE */}

        <div className="nurse-overview-right">

          {/* MEDICINE */}

          <section className="nurse-overview-panel">

            <div className="nurse-panel-heading">

              <div>
                <h3>Medicine Schedule</h3>
                <p>Upcoming medicine reminders.</p>
              </div>

              <Pill size={20} />

            </div>

            <div className="nurse-mini-item">

              <div className="nurse-mini-icon">
                <Clock size={19} />
              </div>

              <div>
                <strong>Abdul Karim</strong>
                <span>A-101 · Morning medication</span>
              </div>

              <small>09:00 AM</small>

            </div>

            <div className="nurse-mini-item">

              <div className="nurse-mini-icon">
                <Clock size={19} />
              </div>

              <div>
                <strong>Fatema Begum</strong>
                <span>A-102 · Daily medication</span>
              </div>

              <small>12:00 PM</small>

            </div>

          </section>

          {/* APPOINTMENTS */}

          <section className="nurse-overview-panel">

            <div className="nurse-panel-heading">

              <div>
                <h3>Upcoming Appointments</h3>
                <p>Today's resident appointments.</p>
              </div>

              <CalendarDays size={20} />

            </div>

            <div className="nurse-appointment">

              <div className="nurse-appointment-date">
                <strong>24</strong>
                <span>DEC</span>
              </div>

              <div>
                <strong>Mohammad Ali</strong>
                <span>Doctor consultation · 11:30 AM</span>
              </div>

            </div>

          </section>

        </div>

      </div>

      {/* QUICK HEALTH SUMMARY */}

      <section className="nurse-health-summary">

        <div className="nurse-health-summary-icon">
          <Activity size={22} />
        </div>

        <div>
          <strong>Health Monitoring Reminder</strong>
          <p>
            Keep resident health observations updated
            and report any unusual changes immediately.
          </p>
        </div>

        <ArrowUpRight size={19} />

      </section>

    </div>
  )
}
