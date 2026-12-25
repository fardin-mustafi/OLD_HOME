
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import {
  Search,
  Plus,
  CalendarDays,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter,
  Stethoscope
} from 'lucide-react'

import './NurseAppointments.css'

// ======================================
// TYPES
// ======================================

type AppointmentStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Cancelled'
  | 'Pending'

interface Appointment {
  id: number
  resident: string
  room: string
  doctor: string
  department: string
  date: string
  time: string
  type: string
  location: string
  notes: string
  status: AppointmentStatus
}

// ======================================
// DEMO DATA
// ======================================

const initialAppointments: Appointment[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    room: 'A-101',
    doctor: 'Dr. Rahman',
    department: 'Cardiology',
    date: '2026-12-24',
    time: '10:00',
    type: 'Regular Checkup',
    location: 'Medical Room 01',
    notes: 'Routine heart health assessment.',
    status: 'Scheduled'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    room: 'A-102',
    doctor: 'Dr. Nusrat',
    department: 'General Medicine',
    date: '2026-12-24',
    time: '11:30',
    type: 'Follow-up',
    location: 'Medical Room 02',
    notes: 'Review previous health assessment.',
    status: 'Pending'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    room: 'B-204',
    doctor: 'Dr. Karim',
    department: 'Neurology',
    date: '2026-12-22',
    time: '14:00',
    type: 'Specialist Consultation',
    location: 'Consultation Room',
    notes: 'Neurological follow-up.',
    status: 'Completed'
  }
]

// ======================================
// EMPTY FORM
// ======================================

const emptyForm: Omit<Appointment, 'id'> = {
  resident: '',
  room: '',
  doctor: '',
  department: 'General Medicine',
  date: '',
  time: '',
  type: 'Regular Checkup',
  location: '',
  notes: '',
  status: 'Scheduled'
}

// ======================================
// MAIN COMPONENT
// ======================================

export default function NurseAppointments() {

  const [appointments, setAppointments] =
    useState<Appointment[]>(() => {
      try {
        const saved = localStorage.getItem(
          'oldhome_nurse_appointments'
        )
        return saved ? JSON.parse(saved) : initialAppointments
      } catch {
        return initialAppointments
      }
    })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Appointment | null>(null)

  const [form, setForm] = useState({ ...emptyForm })

  // ======================================
  // SAVE DATA
  // ======================================

  useEffect(() => {
    localStorage.setItem(
      'oldhome_nurse_appointments',
      JSON.stringify(appointments)
    )
  }, [appointments])

  // ======================================
  // STATISTICS
  // ======================================

  const scheduledCount = appointments.filter(
    a => a.status === 'Scheduled'
  ).length

  const pendingCount = appointments.filter(
    a => a.status === 'Pending'
  ).length

  const completedCount = appointments.filter(
    a => a.status === 'Completed'
  ).length

  const cancelledCount = appointments.filter(
    a => a.status === 'Cancelled'
  ).length

  // ======================================
  // SEARCH AND FILTER
  // ======================================

  const filteredAppointments = useMemo(() => {

    return appointments.filter(a => {

      const query = search.toLowerCase()

      const matchesSearch =
        `${a.resident} ${a.doctor} ${a.room} ${a.department}`
          .toLowerCase()
          .includes(query)

      const matchesStatus =
        statusFilter === 'All' ||
        a.status === statusFilter

      return matchesSearch && matchesStatus

    })

  }, [appointments, search, statusFilter])

  // ======================================
  // ADD APPOINTMENT
  // ======================================

  const openAdd = () => {

    setEditing(null)

    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10)
    })

    setShowForm(true)

  }

  // ======================================
  // EDIT APPOINTMENT
  // ======================================

  const openEdit = (item: Appointment) => {

    setEditing(item.id)

    setForm({
      resident: item.resident,
      room: item.room,
      doctor: item.doctor,
      department: item.department,
      date: item.date,
      time: item.time,
      type: item.type,
      location: item.location,
      notes: item.notes,
      status: item.status
    })

    setShowForm(true)

  }

  // ======================================
  // SAVE APPOINTMENT
  // ======================================

  const saveAppointment = (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault()

    if (editing !== null) {

      setAppointments(previous =>
        previous.map(a =>
          a.id === editing
            ? { ...form, id: editing }
            : a
        )
      )

    } else {

      setAppointments(previous => [
        { ...form, id: Date.now() },
        ...previous
      ])

    }

    setShowForm(false)
    setEditing(null)
    setForm({ ...emptyForm })

  }

  // ======================================
  // DELETE
  // ======================================

  const deleteAppointment = (id: number) => {

    const confirmed = window.confirm(
      'Are you sure you want to delete this appointment?'
    )

    if (confirmed) {

      setAppointments(previous =>
        previous.filter(a => a.id !== id)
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
    status: AppointmentStatus
  ) => {

    setAppointments(previous =>
      previous.map(a =>
        a.id === id
          ? { ...a, status }
          : a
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

    <div className="na-page">

      {/* HEADING */}

      <div className="na-heading">

        <div>

          <span className="na-kicker">
            RESIDENT HEALTHCARE MANAGEMENT
          </span>

          <h1>Appointments</h1>

          <p>
            Manage doctor visits, medical checkups and follow-up schedules.
          </p>

        </div>

        <button
          className="na-add-button"
          onClick={openAdd}
        >
          <Plus size={17} />
          Schedule Appointment
        </button>

      </div>

      {/* STATISTICS */}

      <div className="na-stats-grid">

        <Stat
          icon={<CalendarDays />}
          label="Total Appointments"
          value={appointments.length}
        />

        <Stat
          icon={<Clock />}
          label="Scheduled"
          value={scheduledCount}
        />

        <Stat
          icon={<CheckCircle2 />}
          label="Completed"
          value={completedCount}
        />

        <Stat
          icon={<Users />}
          label="Pending / Cancelled"
          value={pendingCount + cancelledCount}
        />

      </div>

      {/* APPOINTMENT PANEL */}

      <section className="na-panel">

        <div className="na-toolbar">

          <div>
            <h2>Appointment Records</h2>
            <p>
              {filteredAppointments.length} records found
            </p>
          </div>

          <div className="na-filters">

            <label className="na-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search resident or doctor..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="na-filter">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>

          </div>

        </div>

        {/* TABLE */}

        <div className="na-table-wrap">

          <table className="na-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>DOCTOR</th>
                <th>DEPARTMENT</th>
                <th>DATE / TIME</th>
                <th>APPOINTMENT TYPE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredAppointments.map(item => (

                <tr key={item.id}>

                  <td>
                    <div className="na-person">
                      <div className="na-avatar">
                        {item.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{item.resident}</strong>
                        <span>{item.room}</span>
                      </div>
                    </div>
                  </td>

                  <td>{item.doctor}</td>

                  <td>{item.department}</td>

                  <td>
                    <div className="na-date-cell">
                      <strong>{formatDate(item.date)}</strong>
                      <span>{item.time}</span>
                    </div>
                  </td>

                  <td>{item.type}</td>

                  <td>
                    <span className={`na-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="na-actions">

                      <button
                        title="View"
                        onClick={() => setViewing(item)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        title="Edit"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        title="Delete"
                        className="na-delete"
                        onClick={() => deleteAppointment(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredAppointments.length === 0 && (

            <div className="na-empty">
              <CalendarDays size={36} />
              <strong>No appointments found</strong>
              <span>Create an appointment or change your filters.</span>
            </div>

          )}

        </div>

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (

        <div
          className="na-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="na-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="na-modal-heading">

              <div>
                <span className="na-kicker">
                  APPOINTMENT MANAGEMENT
                </span>

                <h2>
                  {editing !== null
                    ? 'Edit Appointment'
                    : 'Schedule Appointment'}
                </h2>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>

            </div>

            <form onSubmit={saveAppointment}>

              <div className="na-form-grid">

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
                  Doctor Name *
                  <input
                    required
                    value={form.doctor}
                    onChange={e =>
                      setForm({ ...form, doctor: e.target.value })
                    }
                    placeholder="Enter doctor name"
                  />
                </label>

                <label>
                  Department *
                  <select
                    value={form.department}
                    onChange={e =>
                      setForm({ ...form, department: e.target.value })
                    }
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Neurology</option>
                    <option>Orthopedics</option>
                    <option>Ophthalmology</option>
                    <option>Dental</option>
                    <option>Psychiatry</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Appointment Date *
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
                  Appointment Time *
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
                  Appointment Type
                  <select
                    value={form.type}
                    onChange={e =>
                      setForm({ ...form, type: e.target.value })
                    }
                  >
                    <option>Regular Checkup</option>
                    <option>Follow-up</option>
                    <option>Specialist Consultation</option>
                    <option>Emergency Visit</option>
                    <option>Routine Test</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as AppointmentStatus
                      })
                    }
                  >
                    <option>Scheduled</option>
                    <option>Pending</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </label>

                <label className="na-full-field">
                  Appointment Location
                  <input
                    value={form.location}
                    onChange={e =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="e.g. Medical Room 01"
                  />
                </label>

                <label className="na-full-field">
                  Notes
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Additional appointment information..."
                  />
                </label>

              </div>

              <div className="na-modal-actions">

                <button
                  type="button"
                  className="na-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="na-save"
                >
                  <Plus size={16} />
                  {editing !== null ? 'Save Changes' : 'Schedule Appointment'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* VIEW DETAILS */}

      {viewing && (

        <div
          className="na-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="na-modal na-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="na-modal-heading">

              <div>
                <span className="na-kicker">
                  APPOINTMENT RECORD
                </span>

                <h2>Appointment Details</h2>
              </div>

              <button onClick={() => setViewing(null)}>
                <X size={20} />
              </button>

            </div>

            <div className="na-detail-header">

              <div className="na-detail-avatar">
                <Stethoscope size={24} />
              </div>

              <div>
                <h3>{viewing.resident}</h3>
                <span>{viewing.room}</span>
              </div>

            </div>

            <div className="na-detail-grid">

              <Detail label="Doctor" value={viewing.doctor} />
              <Detail label="Department" value={viewing.department} />
              <Detail label="Date" value={formatDate(viewing.date)} />
              <Detail label="Time" value={viewing.time} />
              <Detail label="Type" value={viewing.type} />
              <Detail label="Status" value={viewing.status} />
              <Detail label="Location" value={viewing.location || 'Not provided'} />
              <Detail label="Notes" value={viewing.notes || 'No notes'} />

            </div>

            <div className="na-review-actions">

              {viewing.status !== 'Completed' &&
                viewing.status !== 'Cancelled' && (

                <button
                  className="na-complete-button"
                  onClick={() =>
                    updateStatus(viewing.id, 'Completed')
                  }
                >
                  <CheckCircle2 size={15} />
                  Mark Completed
                </button>

              )}

              {viewing.status !== 'Cancelled' &&
                viewing.status !== 'Completed' && (

                <button
                  className="na-cancel-button"
                  onClick={() =>
                    updateStatus(viewing.id, 'Cancelled')
                  }
                >
                  <XCircle size={15} />
                  Cancel Appointment
                </button>

              )}

              <button
                className="na-close-button"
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
// STAT COMPONENT
// ======================================

function Stat({
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {

  return (

    <div className="na-stat-card">

      <div className="na-stat-icon">
        {icon}
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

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

    <div className="na-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>

  )

}
