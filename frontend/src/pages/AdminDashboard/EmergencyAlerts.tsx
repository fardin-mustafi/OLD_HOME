
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  AlertTriangle,
  Siren,
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Activity,
  ClipboardList,
  HeartPulse
} from 'lucide-react'

import './EmergencyAlerts.css'
import {
  readEmergencyRecords,
  saveEmergencyRecords
} from '../ResidentDashboard/residentStorage'

type Priority = 'Critical' | 'High' | 'Medium' | 'Low'
type EmergencyStatus = 'Pending' | 'Responding' | 'Resolved'

type Emergency = {
  id: number
  alertId: string
  resident: string
  room: string
  type: string
  priority: Priority
  date: string
  time: string
  description: string
  assignedStaff: string
  contact: string
  status: EmergencyStatus
  resolution: string
}

const today = new Date().toISOString().slice(0, 10)

const initialAlerts: Emergency[] = [
  {
    id: 1,
    alertId: 'EMG-001',
    resident: 'Mohammad Ali',
    room: 'B-204',
    type: 'Medical Emergency',
    priority: 'Critical',
    date: today,
    time: '09:30',
    description: 'Resident reported chest discomfort. Immediate medical attention required.',
    assignedStaff: 'Nurse Sarah',
    contact: '01700000001',
    status: 'Responding',
    resolution: ''
  },
  {
    id: 2,
    alertId: 'EMG-002',
    resident: 'Fatema Begum',
    room: 'A-102',
    type: 'Fall Incident',
    priority: 'High',
    date: today,
    time: '10:15',
    description: 'Resident slipped near the bathroom. Assessment required.',
    assignedStaff: 'Care Staff Rahim',
    contact: '01700000002',
    status: 'Pending',
    resolution: ''
  },
  {
    id: 3,
    alertId: 'EMG-003',
    resident: 'Abdul Karim',
    room: 'A-101',
    type: 'Medication Issue',
    priority: 'Medium',
    date: today,
    time: '11:00',
    description: 'Medication schedule clarification required.',
    assignedStaff: 'Nurse Sarah',
    contact: '01700000003',
    status: 'Resolved',
    resolution: 'Medication schedule checked and corrected.'
  }
]

const emptyForm: Omit<Emergency, 'id' | 'alertId'> = {
  resident: '',
  room: '',
  type: 'Medical Emergency',
  priority: 'High',
  date: today,
  time: '',
  description: '',
  assignedStaff: '',
  contact: '',
  status: 'Pending',
  resolution: ''
}

const staffMembers = [
  'Nurse Sarah',
  'Nurse Ayesha',
  'Care Staff Rahim',
  'Care Staff Karim',
  'Administrator'
]

const emergencyTypes = [
  'Medical Emergency',
  'Fall Incident',
  'Medication Issue',
  'Fire / Safety Incident',
  'Missing Resident',
  'Behavioural Emergency',
  'Other'
]

const priorityOptions: Priority[] = [
  'Critical',
  'High',
  'Medium',
  'Low'
]

const statusOptions: EmergencyStatus[] = [
  'Pending',
  'Responding',
  'Resolved'
]

export default function EmergencyAlerts() {
  const [alerts, setAlerts] = useState<Emergency[]>(() => readEmergencyRecords(initialAlerts))
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Emergency | null>(null)

  const [form, setForm] = useState({ ...emptyForm })
  const [message, setMessage] = useState('')

  useEffect(() => {
    saveEmergencyRecords(alerts)
  }, [alerts])

  const pendingCount = alerts.filter(
    item => item.status === 'Pending'
  ).length

  const respondingCount = alerts.filter(
    item => item.status === 'Responding'
  ).length

  const resolvedCount = alerts.filter(
    item => item.status === 'Resolved'
  ).length

  const criticalCount = alerts.filter(
    item =>
      item.priority === 'Critical' &&
      item.status !== 'Resolved'
  ).length

  const filteredAlerts = useMemo(() => {
    return alerts.filter(item => {
      const searchable = [
        item.alertId,
        item.resident,
        item.room,
        item.type,
        item.assignedStaff,
        item.description
      ].join(' ').toLowerCase()

      return (
        searchable.includes(search.toLowerCase()) &&
        (priorityFilter === 'All' || item.priority === priorityFilter) &&
        (statusFilter === 'All' || item.status === statusFilter) &&
        (typeFilter === 'All' || item.type === typeFilter)
      )
    })
  }, [alerts, search, priorityFilter, statusFilter, typeFilter])

  function notify(text: string) {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  function openAdd() {
    setEditingId(null)
    setForm({
      ...emptyForm,
      time: new Date().toTimeString().slice(0, 5)
    })
    setShowForm(true)
  }

  function openEdit(item: Emergency) {
    setEditingId(item.id)

    setForm({
      resident: item.resident,
      room: item.room,
      type: item.type,
      priority: item.priority,
      date: item.date,
      time: item.time,
      description: item.description,
      assignedStaff: item.assignedStaff,
      contact: item.contact,
      status: item.status,
      resolution: item.resolution
    })

    setViewing(null)
    setShowForm(true)
  }

  function saveAlert(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (
      !form.resident.trim() ||
      !form.room.trim() ||
      !form.description.trim() ||
      !form.date ||
      !form.time
    ) {
      window.alert('Please complete all required fields.')
      return
    }

    const existing = alerts.find(
      item => item.id === editingId
    )

    const nextNumber = alerts.reduce((max, item) => {
      const number = Number(item.alertId.replace('EMG-', ''))
      return Number.isNaN(number) ? max : Math.max(max, number)
    }, 0) + 1

    const data: Emergency = {
      id: editingId ?? Date.now(),
      alertId: existing?.alertId ??
        `EMG-${String(nextNumber).padStart(3, '0')}`,
      ...form,
      resident: form.resident.trim(),
      room: form.room.trim(),
      description: form.description.trim()
    }

    if (editingId !== null) {
      setAlerts(prev =>
        prev.map(item =>
          item.id === editingId ? data : item
        )
      )
      notify('Emergency alert updated successfully.')
    } else {
      setAlerts(prev => [data, ...prev])
      notify('New emergency alert created.')
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  function updateStatus(
    id: number,
    status: EmergencyStatus
  ) {
    setAlerts(prev =>
      prev.map(item => {
        if (item.id !== id) return item

        return {
          ...item,
          status,
          resolution: status === 'Resolved'
            ? item.resolution || 'Emergency marked as resolved.'
            : item.resolution
        }
      })
    )

    setViewing(null)
    notify(`Emergency status changed to ${status}.`)
  }

  function deleteAlert(id: number) {
    const item = alerts.find(alert => alert.id === id)
    if (!item) return

    if (!window.confirm(`Delete emergency record ${item.alertId}?`)) {
      return
    }

    setAlerts(prev => prev.filter(alert => alert.id !== id))
    setViewing(null)
    notify('Emergency record deleted.')
  }

  function exportCSV() {
    const headers = [
      'Alert ID',
      'Resident',
      'Room',
      'Emergency Type',
      'Priority',
      'Date',
      'Time',
      'Assigned Staff',
      'Contact',
      'Status',
      'Description',
      'Resolution'
    ]

    const rows = filteredAlerts.map(item => [
      item.alertId,
      item.resident,
      item.room,
      item.type,
      item.priority,
      item.date,
      item.time,
      item.assignedStaff,
      item.contact,
      item.status,
      item.description,
      item.resolution
    ])

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'old-home-emergency-reports.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  function formatDate(value: string) {
    if (!value) return '—'

    return new Date(`${value}T00:00:00`).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  return (
    <div className="emergency-page">

      <div className="emergency-heading">
        <div>
          <span className="emergency-kicker">
            RESIDENT SAFETY & INCIDENT RESPONSE
          </span>

          <h2>Emergency Alerts</h2>

          <p>
            Monitor incidents, assign response staff and manage emergency records.
          </p>
        </div>

        <button
          className="emergency-primary"
          onClick={openAdd}
        >
          <Plus size={17} />
          Create Emergency Alert
        </button>
      </div>

      {message && (
        <div className="emergency-message">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* STATISTICS */}

      <section className="emergency-stats">

        <EmergencyStat
          icon={<AlertTriangle />}
          label="Critical Alerts"
          value={criticalCount}
          description="Unresolved critical cases"
          type="critical"
        />

        <EmergencyStat
          icon={<Clock />}
          label="Pending"
          value={pendingCount}
          description="Awaiting response"
          type="pending"
        />

        <EmergencyStat
          icon={<Activity />}
          label="Responding"
          value={respondingCount}
          description="Response in progress"
          type="responding"
        />

        <EmergencyStat
          icon={<CheckCircle2 />}
          label="Resolved"
          value={resolvedCount}
          description="Completed cases"
          type="resolved"
        />

      </section>

      {/* NOTICE */}

      <section className="emergency-notice">

        <div className="emergency-notice-icon">
          <Siren size={22} />
        </div>

        <div>
          <strong>Emergency Response Centre</strong>
          <p>
            Review critical incidents immediately and ensure that
            appropriate medical or care staff are assigned.
          </p>
        </div>

        <span>LIVE RECORDS</span>

      </section>

      {/* EMERGENCY RECORDS */}

      <section className="emergency-table-panel">

        <div className="emergency-toolbar">

          <div>
            <h3>Emergency Records</h3>
            <p>{filteredAlerts.length} records found</p>
          </div>

          <div className="emergency-toolbar-actions">

            <label className="emergency-search">
              <Search size={16} />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search resident or alert..."
              />
            </label>

            <label className="emergency-filter">
              <Filter size={15} />

              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>

                {priorityOptions.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="emergency-filter">

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>

                {statusOptions.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

            </label>

            <label className="emergency-filter">

              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>

                {emergencyTypes.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

            </label>

            <button
              className="emergency-export"
              onClick={exportCSV}
            >
              <Download size={16} />
              Export
            </button>

          </div>

        </div>

        <div className="emergency-table-wrap">

          <table className="emergency-table">

            <thead>
              <tr>
                <th>ALERT ID</th>
                <th>RESIDENT</th>
                <th>EMERGENCY TYPE</th>
                <th>PRIORITY</th>
                <th>DATE & TIME</th>
                <th>ASSIGNED STAFF</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredAlerts.map(item => (

                <tr key={item.id}>

                  <td>
                    <strong className="emergency-id">
                      {item.alertId}
                    </strong>
                  </td>

                  <td>
                    <div className="emergency-resident">

                      <div className="emergency-avatar">
                        {item.resident.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{item.resident}</strong>
                        <span>{item.room}</span>
                      </div>

                    </div>
                  </td>

                  <td>{item.type}</td>

                  <td>
                    <PriorityBadge priority={item.priority} />
                  </td>

                  <td>
                    <div className="emergency-date">
                      <strong>{formatDate(item.date)}</strong>
                      <span>{item.time}</span>
                    </div>
                  </td>

                  <td>{item.assignedStaff || 'Unassigned'}</td>

                  <td>
                    <EmergencyStatusBadge status={item.status} />
                  </td>

                  <td>
                    <div className="emergency-actions">

                      <button
                        title="View details"
                        onClick={() => setViewing(item)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete"
                        className="emergency-delete"
                        onClick={() => deleteAlert(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredAlerts.length === 0 && (
            <div className="emergency-empty">
              <Siren size={35} />
              <strong>No emergency records found.</strong>
              <span>Try changing your search or filters.</span>
            </div>
          )}

        </div>

      </section>

      {/* EMERGENCY HISTORY */}

      <section className="emergency-history">

        <div className="emergency-history-heading">

          <div>
            <h3>Recent Emergency History</h3>
            <p>Latest incident activity</p>
          </div>

          <ClipboardList size={20} />

        </div>

        {alerts.slice(0, 5).map(item => (

          <div className="emergency-history-row" key={item.id}>

            <div
              className={`history-indicator ${item.priority.toLowerCase()}`}
            />

            <div className="history-copy">
              <strong>
                {item.type} — {item.resident}
              </strong>

              <span>
                {item.alertId} · Room {item.room}
              </span>
            </div>

            <div className="history-meta">
              <span>{formatDate(item.date)}</span>
              <EmergencyStatusBadge status={item.status} />
            </div>

          </div>

        ))}

        {alerts.length === 0 && (
          <p className="emergency-no-history">
            No emergency history available.
          </p>
        )}

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (

        <div
          className="emergency-modal-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="emergency-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="emergency-modal-heading">

              <div>
                <span className="emergency-kicker">
                  INCIDENT MANAGEMENT
                </span>

                <h3>
                  {editingId !== null
                    ? 'Edit Emergency Alert'
                    : 'Create Emergency Alert'}
                </h3>

                <p>
                  Enter incident and response information.
                </p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>

            </div>

            <form onSubmit={saveAlert}>

              <div className="emergency-form-grid">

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

                <label>
                  Emergency Type *

                  <select
                    value={form.type}
                    onChange={e =>
                      setForm({ ...form, type: e.target.value })
                    }
                  >
                    {emergencyTypes.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Priority *

                  <select
                    value={form.priority}
                    onChange={e =>
                      setForm({
                        ...form,
                        priority: e.target.value as Priority
                      })
                    }
                  >
                    {priorityOptions.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Incident Date *

                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={e =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </label>

                <label>
                  Incident Time *

                  <input
                    required
                    type="time"
                    value={form.time}
                    onChange={e =>
                      setForm({ ...form, time: e.target.value })
                    }
                  />
                </label>

                <label>
                  Assign Staff

                  <select
                    value={form.assignedStaff}
                    onChange={e =>
                      setForm({
                        ...form,
                        assignedStaff: e.target.value
                      })
                    }
                  >
                    <option value="">Select staff member</option>

                    {staffMembers.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Contact Number

                  <input
                    value={form.contact}
                    onChange={e =>
                      setForm({ ...form, contact: e.target.value })
                    }
                    placeholder="Enter contact number"
                  />
                </label>

                <label>
                  Response Status

                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as EmergencyStatus
                      })
                    }
                  >
                    {statusOptions.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="emergency-full-field">
                  Incident Description *

                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={e =>
                      setForm({
                        ...form,
                        description: e.target.value
                      })
                    }
                    placeholder="Describe what happened..."
                  />
                </label>

                <label className="emergency-full-field">
                  Resolution / Action Taken

                  <textarea
                    rows={2}
                    value={form.resolution}
                    onChange={e =>
                      setForm({
                        ...form,
                        resolution: e.target.value
                      })
                    }
                    placeholder="Enter action taken or resolution..."
                  />
                </label>

              </div>

              <div className="emergency-form-note">
                <HeartPulse size={18} />

                <span>
                  Critical emergencies require immediate human assessment
                  and appropriate emergency response. This demo does not
                  send real-time alerts or contact emergency services.
                </span>
              </div>

              <div className="emergency-modal-actions">

                <button
                  type="button"
                  className="emergency-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="emergency-primary"
                >
                  <Plus size={16} />

                  {editingId !== null
                    ? 'Save Changes'
                    : 'Create Alert'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* DETAILS MODAL */}

      {viewing && (

        <div
          className="emergency-modal-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="emergency-modal emergency-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="emergency-modal-heading">

              <div>
                <span className="emergency-kicker">
                  {viewing.alertId}
                </span>

                <h3>Emergency Details</h3>
              </div>

              <button onClick={() => setViewing(null)}>
                <X />
              </button>

            </div>

            <div className="emergency-detail-title">

              <div className="emergency-detail-icon">
                <AlertTriangle size={25} />
              </div>

              <div>
                <h2>{viewing.type}</h2>

                <span>
                  {viewing.resident} · Room {viewing.room}
                </span>
              </div>

              <PriorityBadge priority={viewing.priority} />

            </div>

            <div className="emergency-detail-grid">

              <Detail label="Alert ID" value={viewing.alertId} />
              <Detail label="Resident" value={viewing.resident} />
              <Detail label="Room" value={viewing.room} />
              <Detail label="Date" value={formatDate(viewing.date)} />
              <Detail label="Time" value={viewing.time} />

              <Detail
                label="Assigned Staff"
                value={viewing.assignedStaff || 'Unassigned'}
              />

              <Detail
                label="Contact"
                value={viewing.contact || 'Not provided'}
              />

              <Detail label="Status" value={viewing.status} />

            </div>

            <div className="emergency-description">

              <strong>Incident Description</strong>
              <p>{viewing.description}</p>

              <strong>Resolution / Action Taken</strong>

              <p>
                {viewing.resolution || 'No resolution recorded yet.'}
              </p>

            </div>

            <div className="emergency-modal-actions">

              <button
                className="emergency-cancel"
                onClick={() => openEdit(viewing)}
              >
                <Pencil size={15} />
                Edit Record
              </button>

              {viewing.status === 'Pending' && (
                <button
                  className="emergency-primary"
                  onClick={() =>
                    updateStatus(viewing.id, 'Responding')
                  }
                >
                  <Activity size={16} />
                  Start Response
                </button>
              )}

              {viewing.status === 'Responding' && (
                <button
                  className="emergency-primary"
                  onClick={() =>
                    updateStatus(viewing.id, 'Resolved')
                  }
                >
                  <CheckCircle2 size={16} />
                  Mark Resolved
                </button>
              )}

            </div>

          </div>

        </div>

      )}

    </div>
  )
}

/* REUSABLE COMPONENTS */

function EmergencyStat({
  icon,
  label,
  value,
  description,
  type
}: {
  icon: ReactNode
  label: string
  value: number
  description: string
  type: string
}) {
  return (
    <div className={`emergency-stat-card ${type}`}>

      <div className="emergency-stat-top">
        <span>{label}</span>
        {icon}
      </div>

      <strong>{value}</strong>

      <small>{description}</small>

    </div>
  )
}

function PriorityBadge({
  priority
}: {
  priority: Priority
}) {
  return (
    <span className={`priority-badge ${priority.toLowerCase()}`}>
      {priority}
    </span>
  )
}

function EmergencyStatusBadge({
  status
}: {
  status: EmergencyStatus
}) {
  return (
    <span className={`emergency-status ${status.toLowerCase()}`}>
      {status}
    </span>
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
    <div className="emergency-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
