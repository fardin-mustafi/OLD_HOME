
import { useMemo, useState, type FormEvent } from 'react'

import {
  Search,
  Plus,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter,
  Activity
} from 'lucide-react'

import './NurseDailyCareTasks.css'

type TaskStatus = 'Pending' | 'Completed' | 'Overdue'

interface CareTask {
  id: number
  resident: string
  room: string
  task: string
  category: string
  date: string
  time: string
  assignedTo: string
  priority: 'Low' | 'Medium' | 'High'
  status: TaskStatus
  notes: string
}

const initialTasks: CareTask[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    room: 'A-101',
    task: 'Morning Hygiene Assistance',
    category: 'Personal Care',
    date: '2026-12-23',
    time: '07:00',
    assignedTo: 'Nurse Rahim',
    priority: 'High',
    status: 'Completed',
    notes: 'Assistance provided with bathing and grooming.'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    room: 'A-102',
    task: 'Blood Pressure Monitoring',
    category: 'Health Monitoring',
    date: '2026-12-23',
    time: '09:00',
    assignedTo: 'Nurse Rahim',
    priority: 'High',
    status: 'Pending',
    notes: 'Record the blood pressure reading.'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    room: 'B-204',
    task: 'Assisted Walking',
    category: 'Mobility',
    date: '2026-12-23',
    time: '10:00',
    assignedTo: 'Nurse Karim',
    priority: 'Medium',
    status: 'Pending',
    notes: 'Assist with safe mobility.'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    room: 'C-301',
    task: 'Meal Assistance',
    category: 'Nutrition',
    date: '2026-12-23',
    time: '12:00',
    assignedTo: 'Nurse Rahim',
    priority: 'Medium',
    status: 'Overdue',
    notes: 'Assist during lunchtime.'
  },
  {
    id: 5,
    resident: 'Abdur Rahman',
    room: 'B-205',
    task: 'Evening Personal Care',
    category: 'Personal Care',
    date: '2026-12-23',
    time: '18:00',
    assignedTo: 'Nurse Karim',
    priority: 'Low',
    status: 'Pending',
    notes: 'Evening hygiene and comfort assistance.'
  }
]

const emptyForm: Omit<CareTask, 'id'> = {
  resident: '',
  room: '',
  task: '',
  category: 'Personal Care',
  date: '',
  time: '',
  assignedTo: '',
  priority: 'Medium',
  status: 'Pending',
  notes: ''
}

export default function NurseDailyCareTasks() {
  const [tasks, setTasks] = useState<CareTask[]>(initialTasks)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<CareTask | null>(null)

  const [form, setForm] = useState({ ...emptyForm })

  const completedCount = tasks.filter(
    task => task.status === 'Completed'
  ).length

  const pendingCount = tasks.filter(
    task => task.status === 'Pending'
  ).length

  const overdueCount = tasks.filter(
    task => task.status === 'Overdue'
  ).length

  const filteredTasks = useMemo(() => {
    const query = search.toLowerCase().trim()

    return tasks.filter(task => {
      const matchesSearch = [
        task.resident,
        task.room,
        task.task,
        task.assignedTo
      ].some(value => value.toLowerCase().includes(query))

      const matchesStatus =
        statusFilter === 'All' ||
        task.status === statusFilter

      const matchesCategory =
        categoryFilter === 'All' ||
        task.category === categoryFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      )
    })
  }, [tasks, search, statusFilter, categoryFilter])

  const openAdd = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  const openEdit = (task: CareTask) => {
    setEditing(task.id)

    setForm({
      resident: task.resident,
      room: task.room,
      task: task.task,
      category: task.category,
      date: task.date,
      time: task.time,
      assignedTo: task.assignedTo,
      priority: task.priority,
      status: task.status,
      notes: task.notes
    })

    setShowForm(true)
  }

  const saveTask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (editing !== null) {
      setTasks(previous =>
        previous.map(task =>
          task.id === editing
            ? { ...form, id: editing }
            : task
        )
      )
    } else {
      setTasks(previous => [
        {
          ...form,
          id: Date.now()
        },
        ...previous
      ])
    }

    setShowForm(false)
    setEditing(null)
    setForm({ ...emptyForm })
  }

  const updateStatus = (
    id: number,
    status: TaskStatus
  ) => {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, status }
          : task
      )
    )

    if (viewing?.id === id) {
      setViewing(previous =>
        previous ? { ...previous, status } : null
      )
    }
  }

  const deleteTask = (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this care task?'
    )

    if (confirmed) {
      setTasks(previous =>
        previous.filter(task => task.id !== id)
      )

      if (viewing?.id === id) {
        setViewing(null)
      }
    }
  }

  const formatDate = (date: string) => {
    if (!date) return 'Not specified'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  return (
    <div className="ndct-page">

      {/* PAGE HEADING */}

      <div className="ndct-heading">

        <div>
          <span className="ndct-kicker">
            NURSING CARE MANAGEMENT
          </span>

          <h1>Daily Care Tasks</h1>

          <p>
            Organize and monitor daily resident care activities.
          </p>
        </div>

        <button
          className="ndct-add-button"
          onClick={openAdd}
        >
          <Plus size={17} />
          Add New Task
        </button>

      </div>

      {/* STATISTICS */}

      <div className="ndct-stats-grid">

        <div className="ndct-stat-card">
          <div className="ndct-stat-icon">
            <ClipboardList size={22} />
          </div>

          <div>
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
            <small>All care activities</small>
          </div>
        </div>

        <div className="ndct-stat-card">
          <div className="ndct-stat-icon completed-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
            <small>Successfully completed</small>
          </div>
        </div>

        <div className="ndct-stat-card">
          <div className="ndct-stat-icon pending-icon">
            <Clock size={22} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
            <small>Awaiting completion</small>
          </div>
        </div>

        <div className="ndct-stat-card">
          <div className="ndct-stat-icon overdue-icon">
            <AlertCircle size={22} />
          </div>

          <div>
            <span>Overdue</span>
            <strong>{overdueCount}</strong>
            <small>Requires attention</small>
          </div>
        </div>

      </div>

      {/* CARE TASK PANEL */}

      <section className="ndct-panel">

        <div className="ndct-toolbar">

          <div>
            <h2>All Care Tasks</h2>
            <p>{filteredTasks.length} task records found</p>
          </div>

          <div className="ndct-filters">

            <label className="ndct-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search resident or task..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="ndct-filter">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </select>
            </label>

            <label className="ndct-filter">
              <Activity size={16} />

              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Personal Care">Personal Care</option>
                <option value="Health Monitoring">Health Monitoring</option>
                <option value="Mobility">Mobility</option>
                <option value="Nutrition">Nutrition</option>
                <option value="Other">Other</option>
              </select>
            </label>

          </div>

        </div>

        {/* TABLE */}

        <div className="ndct-table-wrap">

          <table className="ndct-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>CARE TASK</th>
                <th>CATEGORY</th>
                <th>DATE / TIME</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredTasks.map(task => (
                <tr key={task.id}>

                  <td>
                    <div className="ndct-person">

                      <div className="ndct-avatar">
                        {task.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{task.resident}</strong>
                        <span>{task.room}</span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <strong className="ndct-task-name">
                      {task.task}
                    </strong>
                  </td>

                  <td>
                    <span className="ndct-category">
                      {task.category}
                    </span>
                  </td>

                  <td>
                    <div className="ndct-datetime">
                      <strong>{formatDate(task.date)}</strong>
                      <span>{task.time}</span>
                    </div>
                  </td>

                  <td>
                    <span className={`ndct-priority ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </td>

                  <td>
                    <span className={`ndct-status ${task.status.toLowerCase()}`}>
                      {task.status}
                    </span>
                  </td>

                  <td>
                    <div className="ndct-actions">

                      <button
                        title="View details"
                        onClick={() => setViewing(task)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        title="Edit task"
                        onClick={() => openEdit(task)}
                      >
                        <Pencil size={15} />
                      </button>

                      {task.status !== 'Completed' && (
                        <button
                          className="ndct-complete-action"
                          title="Mark completed"
                          onClick={() =>
                            updateStatus(task.id, 'Completed')
                          }
                        >
                          <CheckCircle2 size={15} />
                        </button>
                      )}

                      <button
                        className="ndct-delete"
                        title="Delete task"
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredTasks.length === 0 && (
            <div className="ndct-empty">
              <ClipboardList size={36} />
              <strong>No care tasks found</strong>
              <span>Try another search or add a new task.</span>
            </div>
          )}

        </div>

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="ndct-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="ndct-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="ndct-modal-heading">

              <div>
                <span className="ndct-kicker">
                  CARE TASK INFORMATION
                </span>

                <h2>
                  {editing !== null
                    ? 'Edit Care Task'
                    : 'Add New Care Task'}
                </h2>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>

            </div>

            <form onSubmit={saveTask}>

              <div className="ndct-form-grid">

                <label>
                  Resident Name *
                  <input
                    required
                    value={form.resident}
                    onChange={e =>
                      setForm({ ...form, resident: e.target.value })
                    }
                    placeholder="Enter resident name"
                  />
                </label>

                <label>
                  Room Number *
                  <input
                    required
                    value={form.room}
                    onChange={e =>
                      setForm({ ...form, room: e.target.value })
                    }
                    placeholder="e.g. A-101"
                  />
                </label>

                <label className="ndct-full-field">
                  Care Task Name *
                  <input
                    required
                    value={form.task}
                    onChange={e =>
                      setForm({ ...form, task: e.target.value })
                    }
                    placeholder="Enter care task"
                  />
                </label>

                <label>
                  Category *
                  <select
                    value={form.category}
                    onChange={e =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option>Personal Care</option>
                    <option>Health Monitoring</option>
                    <option>Mobility</option>
                    <option>Nutrition</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    value={form.priority}
                    onChange={e =>
                      setForm({
                        ...form,
                        priority: e.target.value as CareTask['priority']
                      })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </label>

                <label>
                  Scheduled Date *
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={e =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </label>

                <label>
                  Scheduled Time *
                  <input
                    type="time"
                    required
                    value={form.time}
                    onChange={e =>
                      setForm({ ...form, time: e.target.value })
                    }
                  />
                </label>

                <label>
                  Assigned Nurse *
                  <input
                    required
                    value={form.assignedTo}
                    onChange={e =>
                      setForm({ ...form, assignedTo: e.target.value })
                    }
                    placeholder="Nurse name"
                  />
                </label>

                <label>
                  Task Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as TaskStatus
                      })
                    }
                  >
                    <option>Pending</option>
                    <option>Completed</option>
                    <option>Overdue</option>
                  </select>
                </label>

                <label className="ndct-full-field">
                  Notes / Instructions
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Enter care instructions..."
                  />
                </label>

              </div>

              <div className="ndct-modal-actions">

                <button
                  type="button"
                  className="ndct-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ndct-save"
                >
                  <Plus size={16} />
                  {editing !== null ? 'Save Changes' : 'Add Task'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* TASK DETAILS */}

      {viewing && (
        <div
          className="ndct-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="ndct-modal ndct-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="ndct-modal-heading">

              <div>
                <span className="ndct-kicker">
                  CARE ACTIVITY DETAILS
                </span>

                <h2>Task Information</h2>
              </div>

              <button onClick={() => setViewing(null)}>
                <X size={20} />
              </button>

            </div>

            <div className="ndct-detail-header">

              <div className="ndct-detail-avatar">
                <ClipboardList size={24} />
              </div>

              <div>
                <h3>{viewing.task}</h3>
                <span>
                  {viewing.resident} · {viewing.room}
                </span>
              </div>

            </div>

            <div className="ndct-detail-grid">

              <Detail label="Category" value={viewing.category} />
              <Detail label="Priority" value={viewing.priority} />
              <Detail label="Scheduled Date" value={formatDate(viewing.date)} />
              <Detail label="Scheduled Time" value={viewing.time} />
              <Detail label="Assigned Nurse" value={viewing.assignedTo} />
              <Detail label="Status" value={viewing.status} />

              <div className="ndct-detail-item ndct-full-field">
                <span>Notes / Instructions</span>
                <strong>
                  {viewing.notes || 'No additional notes'}
                </strong>
              </div>

            </div>

            <div className="ndct-detail-actions">

              {viewing.status !== 'Completed' && (
                <button
                  className="ndct-mark-complete"
                  onClick={() =>
                    updateStatus(viewing.id, 'Completed')
                  }
                >
                  <CheckCircle2 size={16} />
                  Mark as Completed
                </button>
              )}

              <button
                className="ndct-close-details"
                onClick={() => setViewing(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}

function Detail({
  label,
  value
}: {
  label: string
  value: string
}) {
  return (
    <div className="ndct-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
