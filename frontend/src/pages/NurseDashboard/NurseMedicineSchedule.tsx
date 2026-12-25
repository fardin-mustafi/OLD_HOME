
import { useMemo, useState, type FormEvent } from 'react'
import {
  Search,
  Plus,
  Pill,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter,
  CalendarDays
} from 'lucide-react'

import './NurseMedicineSchedule.css'

type DoseStatus = 'Pending' | 'Given' | 'Missed'

interface Medicine {
  id: number
  resident: string
  room: string
  medicine: string
  dosage: string
  frequency: string
  time: string
  startDate: string
  endDate: string
  instruction: string
  prescribedBy: string
  status: DoseStatus
  notes: string
}

const initialMedicines: Medicine[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    room: 'A-101',
    medicine: 'Amlodipine',
    dosage: '5 mg',
    frequency: 'Once Daily',
    time: '08:00',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    instruction: 'After Food',
    prescribedBy: 'Dr. Rahman',
    status: 'Given',
    notes: 'Follow prescribed instructions.'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    room: 'A-102',
    medicine: 'Metformin',
    dosage: '500 mg',
    frequency: 'Twice Daily',
    time: '09:00',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    instruction: 'With Food',
    prescribedBy: 'Dr. Ahmed',
    status: 'Pending',
    notes: 'Monitor administration.'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    room: 'B-204',
    medicine: 'Paracetamol',
    dosage: '500 mg',
    frequency: 'As Prescribed',
    time: '12:00',
    startDate: '2026-12-15',
    endDate: '2026-12-25',
    instruction: 'After Food',
    prescribedBy: 'Dr. Hasan',
    status: 'Pending',
    notes: 'Follow the current prescription.'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    room: 'C-301',
    medicine: 'Calcium Supplement',
    dosage: '500 mg',
    frequency: 'Once Daily',
    time: '14:00',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    instruction: 'After Food',
    prescribedBy: 'Dr. Karim',
    status: 'Given',
    notes: 'Follow prescribed instructions.'
  },
  {
    id: 5,
    resident: 'Abdul Karim',
    room: 'A-101',
    medicine: 'Vitamin D',
    dosage: '1000 IU',
    frequency: 'Once Daily',
    time: '20:00',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    instruction: 'With Food',
    prescribedBy: 'Dr. Rahman',
    status: 'Pending',
    notes: 'Follow prescribed instructions.'
  }
]

const emptyForm: Omit<Medicine, 'id' | 'status'> = {
  resident: '',
  room: '',
  medicine: '',
  dosage: '',
  frequency: 'Once Daily',
  time: '',
  startDate: '',
  endDate: '',
  instruction: 'After Food',
  prescribedBy: '',
  notes: ''
}

export default function NurseMedicineSchedule() {
  const [medicines, setMedicines] =
    useState<Medicine[]>(initialMedicines)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Medicine | null>(null)

  const [form, setForm] = useState({ ...emptyForm })

  const today = new Date().toISOString().slice(0, 10)

  const givenCount = medicines.filter(
    item => item.status === 'Given'
  ).length

  const pendingCount = medicines.filter(
    item => item.status === 'Pending'
  ).length

  const missedCount = medicines.filter(
    item => item.status === 'Missed'
  ).length

  const filteredMedicines = useMemo(() => {
    const query = search.toLowerCase().trim()

    return medicines.filter(item => {
      const matchesSearch = [
        item.resident,
        item.room,
        item.medicine,
        item.prescribedBy
      ].some(value => value.toLowerCase().includes(query))

      const matchesStatus =
        statusFilter === 'All' ||
        item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [medicines, search, statusFilter])

  const openAdd = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  const openEdit = (item: Medicine) => {
    setEditing(item.id)

    setForm({
      resident: item.resident,
      room: item.room,
      medicine: item.medicine,
      dosage: item.dosage,
      frequency: item.frequency,
      time: item.time,
      startDate: item.startDate,
      endDate: item.endDate,
      instruction: item.instruction,
      prescribedBy: item.prescribedBy,
      notes: item.notes
    })

    setShowForm(true)
  }

  const saveMedicine = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (form.endDate < form.startDate) {
      alert('End date cannot be earlier than start date.')
      return
    }

    if (editing !== null) {
      setMedicines(previous =>
        previous.map(item =>
          item.id === editing
            ? { ...form, id: editing, status: item.status }
            : item
        )
      )
    } else {
      setMedicines(previous => [
        {
          ...form,
          id: Date.now(),
          status: 'Pending'
        },
        ...previous
      ])
    }

    setShowForm(false)
    setEditing(null)
    setForm({ ...emptyForm })
  }

  const updateDoseStatus = (
    id: number,
    status: DoseStatus
  ) => {
    setMedicines(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status }
          : item
      )
    )

    if (viewing?.id === id) {
      setViewing(previous =>
        previous ? { ...previous, status } : null
      )
    }
  }

  const deleteMedicine = (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this medicine schedule?'
    )

    if (confirmed) {
      setMedicines(previous =>
        previous.filter(item => item.id !== id)
      )

      if (viewing?.id === id) {
        setViewing(null)
      }
    }
  }

  const formatDate = (date: string) => {
    if (!date) return 'Not available'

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
    <div className="nms-page">

      {/* PAGE HEADING */}

      <div className="nms-heading">

        <div>
          <span className="nms-kicker">
            NURSING CARE MANAGEMENT
          </span>

          <h1>Medicine Schedule</h1>

          <p>
            Manage resident medication schedules and daily dose records.
          </p>
        </div>

        <button
          className="nms-add-button"
          onClick={openAdd}
        >
          <Plus size={17} />
          Add Medicine Schedule
        </button>

      </div>

      {/* STATISTICS */}

      <div className="nms-stats-grid">

        <div className="nms-stat-card">
          <div className="nms-stat-icon">
            <Pill size={22} />
          </div>

          <div>
            <span>Total Schedules</span>
            <strong>{medicines.length}</strong>
            <small>All medicine schedules</small>
          </div>
        </div>

        <div className="nms-stat-card">
          <div className="nms-stat-icon given-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Administered</span>
            <strong>{givenCount}</strong>
            <small>Marked as given</small>
          </div>
        </div>

        <div className="nms-stat-card">
          <div className="nms-stat-icon pending-icon">
            <Clock size={22} />
          </div>

          <div>
            <span>Pending Doses</span>
            <strong>{pendingCount}</strong>
            <small>Awaiting administration</small>
          </div>
        </div>

        <div className="nms-stat-card">
          <div className="nms-stat-icon missed-icon">
            <AlertCircle size={22} />
          </div>

          <div>
            <span>Missed Doses</span>
            <strong>{missedCount}</strong>
            <small>Requires follow-up</small>
          </div>
        </div>

      </div>

      {/* TODAY'S SCHEDULE */}

      <div className="nms-today-banner">

        <div className="nms-today-icon">
          <CalendarDays size={23} />
        </div>

        <div>
          <strong>Today's Medicine Schedule</strong>
          <span>
            {formatDate(today)} · {medicines.length} demo schedule records
          </span>
        </div>

        <div className="nms-today-progress">
          <strong>
            {medicines.length
              ? Math.round((givenCount / medicines.length) * 100)
              : 0}%
          </strong>
          <span>Marked as given</span>
        </div>

      </div>

      {/* MEDICINE TABLE */}

      <section className="nms-panel">

        <div className="nms-toolbar">

          <div>
            <h2>All Medicine Schedules</h2>
            <p>{filteredMedicines.length} schedules found</p>
          </div>

          <div className="nms-filters">

            <label className="nms-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search resident or medicine..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="nms-filter">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Given">Given</option>
                <option value="Missed">Missed</option>
              </select>
            </label>

          </div>

        </div>

        <div className="nms-table-wrap">

          <table className="nms-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>MEDICINE</th>
                <th>DOSAGE</th>
                <th>SCHEDULE TIME</th>
                <th>INSTRUCTION</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredMedicines.map(item => (
                <tr key={item.id}>

                  <td>
                    <div className="nms-person">

                      <div className="nms-avatar">
                        {item.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{item.resident}</strong>
                        <span>{item.room}</span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <div className="nms-medicine-name">
                      <Pill size={15} />
                      {item.medicine}
                    </div>
                  </td>

                  <td>{item.dosage}</td>

                  <td>
                    <span className="nms-time">
                      <Clock size={14} />
                      {item.time}
                    </span>
                  </td>

                  <td>{item.instruction}</td>

                  <td>
                    <span className={`nms-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="nms-actions">

                      <button
                        title="View details"
                        onClick={() => setViewing(item)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        title="Edit schedule"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>

                      {item.status === 'Pending' && (
                        <button
                          className="nms-given-action"
                          title="Mark as given"
                          onClick={() => updateDoseStatus(item.id, 'Given')}
                        >
                          <CheckCircle2 size={15} />
                        </button>
                      )}

                      <button
                        className="nms-delete"
                        title="Delete schedule"
                        onClick={() => deleteMedicine(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredMedicines.length === 0 && (
            <div className="nms-empty">
              <Pill size={36} />
              <strong>No medicine schedules found</strong>
              <span>Try another search or filter.</span>
            </div>
          )}

        </div>

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="nms-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="nms-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nms-modal-heading">

              <div>
                <span className="nms-kicker">
                  MEDICATION INFORMATION
                </span>

                <h2>
                  {editing !== null
                    ? 'Edit Medicine Schedule'
                    : 'Add Medicine Schedule'}
                </h2>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>

            </div>

            <form onSubmit={saveMedicine}>

              <div className="nms-form-grid">

                <label>
                  Resident Name *
                  <input
                    required
                    value={form.resident}
                    onChange={e =>
                      setForm({ ...form, resident: e.target.value })
                    }
                    placeholder="Resident full name"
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
                  Medicine Name *
                  <input
                    required
                    value={form.medicine}
                    onChange={e =>
                      setForm({ ...form, medicine: e.target.value })
                    }
                    placeholder="Enter prescribed medicine"
                  />
                </label>

                <label>
                  Dosage *
                  <input
                    required
                    value={form.dosage}
                    onChange={e =>
                      setForm({ ...form, dosage: e.target.value })
                    }
                    placeholder="e.g. 500 mg"
                  />
                </label>

                <label>
                  Frequency *
                  <select
                    value={form.frequency}
                    onChange={e =>
                      setForm({ ...form, frequency: e.target.value })
                    }
                  >
                    <option>Once Daily</option>
                    <option>Twice Daily</option>
                    <option>Three Times Daily</option>
                    <option>As Prescribed</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Schedule Time *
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
                  Start Date *
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={e =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                  />
                </label>

                <label>
                  End Date *
                  <input
                    type="date"
                    required
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={e =>
                      setForm({ ...form, endDate: e.target.value })
                    }
                  />
                </label>

                <label>
                  Food Instruction
                  <select
                    value={form.instruction}
                    onChange={e =>
                      setForm({ ...form, instruction: e.target.value })
                    }
                  >
                    <option>Before Food</option>
                    <option>After Food</option>
                    <option>With Food</option>
                    <option>As Prescribed</option>
                  </select>
                </label>

                <label>
                  Prescribed By *
                  <input
                    required
                    value={form.prescribedBy}
                    onChange={e =>
                      setForm({ ...form, prescribedBy: e.target.value })
                    }
                    placeholder="Doctor's name"
                  />
                </label>

                <label className="nms-full-field">
                  Notes
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Additional instructions from the prescription"
                  />
                </label>

              </div>

              <div className="nms-form-warning">
                <AlertCircle size={16} />
                <span>
                  Enter medication details exactly as documented in the
                  authorized prescription. This form does not prescribe
                  or validate medication doses.
                </span>
              </div>

              <div className="nms-modal-actions">

                <button
                  type="button"
                  className="nms-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="nms-save">
                  <Plus size={16} />
                  {editing !== null ? 'Save Changes' : 'Add Schedule'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* VIEW DETAILS */}

      {viewing && (
        <div
          className="nms-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="nms-modal nms-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nms-modal-heading">

              <div>
                <span className="nms-kicker">
                  MEDICATION DETAILS
                </span>
                <h2>Medicine Information</h2>
              </div>

              <button onClick={() => setViewing(null)}>
                <X size={20} />
              </button>

            </div>

            <div className="nms-detail-header">

              <div className="nms-detail-avatar">
                <Pill size={24} />
              </div>

              <div>
                <h3>{viewing.medicine}</h3>
                <span>{viewing.resident} · {viewing.room}</span>
              </div>

            </div>

            <div className="nms-detail-grid">

              <Detail label="Dosage" value={viewing.dosage} />
              <Detail label="Frequency" value={viewing.frequency} />
              <Detail label="Schedule Time" value={viewing.time} />
              <Detail label="Food Instruction" value={viewing.instruction} />
              <Detail label="Start Date" value={formatDate(viewing.startDate)} />
              <Detail label="End Date" value={formatDate(viewing.endDate)} />
              <Detail label="Prescribed By" value={viewing.prescribedBy} />
              <Detail label="Status" value={viewing.status} />

              <div className="nms-detail-item nms-full-field">
                <span>Additional Notes</span>
                <strong>{viewing.notes || 'No additional notes'}</strong>
              </div>

            </div>

            <div className="nms-detail-actions">

              {viewing.status === 'Pending' && (
                <>
                  <button
                    className="nms-mark-given"
                    onClick={() => updateDoseStatus(viewing.id, 'Given')}
                  >
                    <CheckCircle2 size={16} />
                    Mark as Given
                  </button>

                  <button
                    className="nms-mark-missed"
                    onClick={() => updateDoseStatus(viewing.id, 'Missed')}
                  >
                    <AlertCircle size={16} />
                    Mark as Missed
                  </button>
                </>
              )}

              <button
                className="nms-close-details"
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
    <div className="nms-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
