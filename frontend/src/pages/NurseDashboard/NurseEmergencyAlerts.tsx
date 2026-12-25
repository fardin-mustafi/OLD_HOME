
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import {
  Search,
  Plus,
  Siren,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter
} from 'lucide-react'

import './NurseEmergencyAlerts.css'
import {
  readNurseEmergencyRecords,
  saveNurseEmergencyRecords,
  type EmergencyPriority as Priority,
  type EmergencyStatus as AlertStatus,
  type NurseEmergencyRecord as EmergencyAlert
} from '../ResidentDashboard/residentStorage'

// ======================================
// TYPES
// ======================================

// ======================================
// DEMO DATA
// ======================================

const initialAlerts: EmergencyAlert[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    room: 'A-101',
    emergencyType: 'Fall / Injury',
    priority: 'Critical',
    date: '2026-12-23',
    time: '08:30',
    description: 'Resident reported a fall. Immediate assessment requested.',
    assignedStaff: 'Nurse Rahim',
    contactNumber: '01712345678',
    location: 'Room A-101',
    status: 'Responding'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    room: 'A-102',
    emergencyType: 'High Blood Pressure',
    priority: 'High',
    date: '2026-12-23',
    time: '09:15',
    description: 'Elevated blood pressure reading requires clinical review.',
    assignedStaff: 'Nurse Karim',
    contactNumber: '01812345678',
    location: 'Room A-102',
    status: 'Pending'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    room: 'B-204',
    emergencyType: 'Breathing Difficulty',
    priority: 'Critical',
    date: '2026-12-22',
    time: '17:20',
    description: 'Breathing difficulty reported. Emergency assessment initiated.',
    assignedStaff: 'Nurse Rahim',
    contactNumber: '01912345678',
    location: 'Room B-204',
    status: 'Resolved'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    room: 'C-301',
    emergencyType: 'General Health Concern',
    priority: 'Medium',
    date: '2026-12-22',
    time: '14:10',
    description: 'Resident reported discomfort and requested assistance.',
    assignedStaff: 'Nurse Karim',
    contactNumber: '01612345678',
    location: 'Room C-301',
    status: 'Pending'
  }
]

// ======================================
// EMPTY FORM
// ======================================

const emptyForm: Omit<EmergencyAlert, 'id'> = {
  resident: '',
  room: '',
  emergencyType: 'General Health Concern',
  priority: 'Medium',
  date: '',
  time: '',
  description: '',
  assignedStaff: '',
  contactNumber: '',
  location: '',
  status: 'Pending'
}

// ======================================
// MAIN COMPONENT
// ======================================

export default function NurseEmergencyAlerts() {

  const [alerts, setAlerts] = useState<EmergencyAlert[]>(() => {
    return readNurseEmergencyRecords(initialAlerts)
  })

  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<EmergencyAlert | null>(null)

  const [form, setForm] = useState({ ...emptyForm })

  // ======================================
  // SAVE DATA
  // ======================================

  useEffect(() => {
    saveNurseEmergencyRecords(alerts)
  }, [alerts])

  // ======================================
  // STATISTICS
  // ======================================

  const criticalCount = alerts.filter(
    item => item.priority === 'Critical' &&
      item.status !== 'Resolved'
  ).length

  const highCount = alerts.filter(
    item => item.priority === 'High' &&
      item.status !== 'Resolved'
  ).length

  const pendingCount = alerts.filter(
    item => item.status === 'Pending'
  ).length

  const resolvedCount = alerts.filter(
    item => item.status === 'Resolved'
  ).length

  // ======================================
  // SEARCH AND FILTER
  // ======================================

  const filteredAlerts = useMemo(() => {

    return alerts.filter(item => {

      const query = search.toLowerCase()

      const matchesSearch =
        `${item.resident} ${item.room} ${item.emergencyType} ${item.assignedStaff}`
          .toLowerCase()
          .includes(query)

      const matchesPriority =
        priorityFilter === 'All' ||
        item.priority === priorityFilter

      const matchesStatus =
        statusFilter === 'All' ||
        item.status === statusFilter

      return (
        matchesSearch &&
        matchesPriority &&
        matchesStatus
      )

    })

  }, [alerts, search, priorityFilter, statusFilter])

  // ======================================
  // ADD ALERT
  // ======================================

  const openAdd = () => {

    setEditing(null)

    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5)
    })

    setShowForm(true)
  }

  // ======================================
  // EDIT ALERT
  // ======================================

  const openEdit = (item: EmergencyAlert) => {

    setEditing(item.id)

    setForm({
      resident: item.resident,
      room: item.room,
      emergencyType: item.emergencyType,
      priority: item.priority,
      date: item.date,
      time: item.time,
      description: item.description,
      assignedStaff: item.assignedStaff,
      contactNumber: item.contactNumber,
      location: item.location,
      status: item.status
    })

    setShowForm(true)
  }

  // ======================================
  // SAVE ALERT
  // ======================================

  const saveAlert = (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault()

    if (editing !== null) {

      setAlerts(previous =>
        previous.map(item =>
          item.id === editing
            ? { ...form, id: editing }
            : item
        )
      )

    } else {

      setAlerts(previous => [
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

  // ======================================
  // DELETE ALERT
  // ======================================

  const deleteAlert = (id: number) => {

    const confirmed = window.confirm(
      'Are you sure you want to delete this emergency alert?'
    )

    if (confirmed) {

      setAlerts(previous =>
        previous.filter(item => item.id !== id)
      )

      if (viewing?.id === id) {
        setViewing(null)
      }

    }
  }

  // ======================================
  // UPDATE STATUS
  // ======================================

  const updateStatus = (
    id: number,
    status: AlertStatus
  ) => {

    setAlerts(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status }
          : item
      )
    )

    setViewing(previous =>
      previous?.id === id
        ? { ...previous, status }
        : previous
    )
  }

  // ======================================
  // DATE FORMAT
  // ======================================

  const formatDate = (date: string) => {

    if (!date) return '—'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  // ======================================
  // MAIN UI
  // ======================================

  return (

    <div className="nea-page">

      {/* PAGE HEADING */}

      <div className="nea-heading">

        <div>

          <span className="nea-kicker">
            EMERGENCY RESPONSE MANAGEMENT
          </span>

          <h1>Emergency Alerts</h1>

          <p>
            Monitor, manage and respond to resident emergencies.
          </p>

        </div>

        <button
          className="nea-add-button"
          onClick={openAdd}
        >
          <Plus size={17} />
          Create Emergency Alert
        </button>

      </div>

      {/* STATISTICS */}

      <div className="nea-stats-grid">

        <div className="nea-stat-card">

          <div className="nea-stat-icon">
            <Siren size={22} />
          </div>

          <div>
            <span>Total Alerts</span>
            <strong>{alerts.length}</strong>
            <small>All recorded alerts</small>
          </div>

        </div>

        <div className="nea-stat-card">

          <div className="nea-stat-icon critical-icon">
            <AlertTriangle size={22} />
          </div>

          <div>
            <span>Critical Active</span>
            <strong>{criticalCount}</strong>
            <small>Requires urgent attention</small>
          </div>

        </div>

        <div className="nea-stat-card">

          <div className="nea-stat-icon pending-icon">
            <Clock size={22} />
          </div>

          <div>
            <span>Pending Response</span>
            <strong>{pendingCount}</strong>
            <small>Awaiting response</small>
          </div>

        </div>

        <div className="nea-stat-card">

          <div className="nea-stat-icon resolved-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
            <small>Completed alerts</small>
          </div>

        </div>

      </div>

      {/* HIGH PRIORITY SUMMARY */}

      <div className="nea-priority-summary">

        <div>
          <AlertTriangle size={19} />
          <span>Active high-priority alerts</span>
        </div>

        <strong>
          {criticalCount + highCount}
        </strong>

      </div>

      {/* ALERT TABLE */}

      <section className="nea-panel">

        <div className="nea-toolbar">

          <div>
            <h2>Emergency History</h2>
            <p>{filteredAlerts.length} records found</p>
          </div>

          <div className="nea-filters">

            <label className="nea-search">

              <Search size={17} />

              <input
                type="search"
                placeholder="Search resident, room or type..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

            </label>

            <label className="nea-filter">

              <Filter size={16} />

              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

            </label>

            <label className="nea-filter">

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Responding">Responding</option>
                <option value="Resolved">Resolved</option>
              </select>

            </label>

          </div>

        </div>

        {/* TABLE */}

        <div className="nea-table-wrap">

          <table className="nea-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>EMERGENCY TYPE</th>
                <th>PRIORITY</th>
                <th>DATE / TIME</th>
                <th>ASSIGNED STAFF</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredAlerts.map(item => (

                <tr key={item.id}>

                  <td>
                    <div className="nea-person">

                      <div className="nea-avatar">
                        {item.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{item.resident}</strong>
                        <span>{item.room}</span>
                      </div>

                    </div>
                  </td>

                  <td>{item.emergencyType}</td>

                  <td>
                    <span className={`nea-priority ${item.priority.toLowerCase()}`}>
                      {item.priority}
                    </span>
                  </td>

                  <td>
                    <div className="nea-date-cell">
                      <strong>{formatDate(item.date)}</strong>
                      <span>{item.time}</span>
                    </div>
                  </td>

                  <td>{item.assignedStaff || 'Unassigned'}</td>

                  <td>
                    <span className={`nea-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="nea-actions">

                      <button
                        title="View details"
                        onClick={() => setViewing(item)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        title="Edit alert"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        title="Delete alert"
                        className="nea-delete"
                        onClick={() => deleteAlert(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredAlerts.length === 0 && (

            <div className="nea-empty">
              <Siren size={36} />
              <strong>No emergency alerts found</strong>
              <span>Try another search or create an alert.</span>
            </div>

          )}

        </div>

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (

        <div
          className="nea-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="nea-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nea-modal-heading">

              <div>
                <span className="nea-kicker">
                  EMERGENCY MANAGEMENT
                </span>

                <h2>
                  {editing !== null
                    ? 'Edit Emergency Alert'
                    : 'Create Emergency Alert'}
                </h2>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>

            </div>

            <form onSubmit={saveAlert}>

              <div className="nea-form-grid">

                <label>
                  Resident Name *
                  <input
                    required
                    value={form.resident}
                    onChange={e =>
                      setForm({ ...form, resident: e.target.value })
                    }
                    placeholder="Resident name"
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

                <label>
                  Emergency Type *
                  <select
                    required
                    value={form.emergencyType}
                    onChange={e =>
                      setForm({
                        ...form,
                        emergencyType: e.target.value
                      })
                    }
                  >
                    <option>General Health Concern</option>
                    <option>Fall / Injury</option>
                    <option>Breathing Difficulty</option>
                    <option>Chest Pain</option>
                    <option>High Blood Pressure</option>
                    <option>Low Blood Sugar</option>
                    <option>Unconsciousness</option>
                    <option>Seizure</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Priority *
                  <select
                    required
                    value={form.priority}
                    onChange={e =>
                      setForm({
                        ...form,
                        priority: e.target.value as Priority
                      })
                    }
                  >
                    <option>Critical</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </label>

                <label>
                  Alert Date *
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
                  Alert Time *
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
                  Assigned Staff
                  <input
                    value={form.assignedStaff}
                    onChange={e =>
                      setForm({
                        ...form,
                        assignedStaff: e.target.value
                      })
                    }
                    placeholder="Staff / Nurse name"
                  />
                </label>

                <label>
                  Contact Number
                  <input
                    type="tel"
                    value={form.contactNumber}
                    onChange={e =>
                      setForm({
                        ...form,
                        contactNumber: e.target.value
                      })
                    }
                    placeholder="Phone number"
                  />
                </label>

                <label className="nea-full-field">
                  Emergency Location
                  <input
                    value={form.location}
                    onChange={e =>
                      setForm({
                        ...form,
                        location: e.target.value
                      })
                    }
                    placeholder="Location of emergency"
                  />
                </label>

                <label>
                  Response Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as AlertStatus
                      })
                    }
                  >
                    <option>Pending</option>
                    <option>Responding</option>
                    <option>Resolved</option>
                  </select>
                </label>

                <label className="nea-full-field">
                  Emergency Description *
                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={e =>
                      setForm({
                        ...form,
                        description: e.target.value
                      })
                    }
                    placeholder="Describe the emergency and action required..."
                  />
                </label>

              </div>

              <div className="nea-modal-actions">

                <button
                  type="button"
                  className="nea-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="nea-save"
                >
                  <Plus size={16} />
                  {editing !== null ? 'Save Changes' : 'Create Alert'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* ALERT DETAILS */}

      {viewing && (

        <div
          className="nea-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="nea-modal nea-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nea-modal-heading">

              <div>
                <span className="nea-kicker">
                  EMERGENCY RECORD
                </span>

                <h2>Alert Details</h2>
              </div>

              <button onClick={() => setViewing(null)}>
                <X size={20} />
              </button>

            </div>

            <div className="nea-detail-header">

              <div className="nea-detail-avatar">
                <AlertTriangle size={25} />
              </div>

              <div>
                <h3>{viewing.resident}</h3>
                <span>{viewing.room}</span>
              </div>

            </div>

            <div className="nea-detail-grid">

              <Detail label="Emergency Type" value={viewing.emergencyType} />

              <Detail label="Priority" value={viewing.priority} />

              <Detail label="Date" value={formatDate(viewing.date)} />

              <Detail label="Time" value={viewing.time} />

              <Detail label="Assigned Staff" value={viewing.assignedStaff || 'Unassigned'} />

              <Detail label="Contact Number" value={viewing.contactNumber || 'Not provided'} />

              <Detail label="Location" value={viewing.location || 'Not provided'} />

              <Detail label="Status" value={viewing.status} />

              <div className="nea-detail-item nea-full-field">
                <span>Description</span>
                <strong>{viewing.description}</strong>
              </div>

            </div>

            <div className="nea-review-actions">

              {viewing.status === 'Pending' && (

                <button
                  className="nea-respond-button"
                  onClick={() =>
                    updateStatus(viewing.id, 'Responding')
                  }
                >
                  Mark Responding
                </button>

              )}

              {viewing.status !== 'Resolved' && (

                <button
                  className="nea-resolve-button"
                  onClick={() =>
                    updateStatus(viewing.id, 'Resolved')
                  }
                >
                  <CheckCircle2 size={15} />
                  Mark Resolved
                </button>

              )}

              <button
                className="nea-close-button"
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

// ======================================
// DETAIL COMPONENT
// ======================================

function Detail({
  label,
  value
}: {
  label: string
  value: string
}) {

  return (

    <div className="nea-detail-item">

      <span>{label}</span>

      <strong>{value}</strong>

    </div>

  )

}
