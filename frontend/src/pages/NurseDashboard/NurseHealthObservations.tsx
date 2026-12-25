
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import {
  Search,
  Plus,
  Activity,
  HeartPulse,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter,
  UserRound,
} from 'lucide-react'

import './NurseHealthObservations.css'

// ======================================
// TYPES
// ======================================

type ObservationStatus = 'Normal' | 'Abnormal' | 'Pending Review'

interface Observation {
  id: number
  resident: string
  room: string
  date: string
  time: string
  systolic: string
  diastolic: string
  temperature: string
  pulse: string
  oxygen: string
  bloodSugar: string
  weight: string
  notes: string
  status: ObservationStatus
  recordedBy: string
}

// ======================================
// DEMO DATA
// ======================================

const initialObservations: Observation[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    room: 'A-101',
    date: '2026-12-23',
    time: '08:30',
    systolic: '120',
    diastolic: '80',
    temperature: '36.8',
    pulse: '76',
    oxygen: '98',
    bloodSugar: '105',
    weight: '65',
    notes: 'Resident feeling comfortable.',
    status: 'Normal',
    recordedBy: 'Nurse Rahim'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    room: 'A-102',
    date: '2026-12-23',
    time: '09:15',
    systolic: '150',
    diastolic: '95',
    temperature: '37.0',
    pulse: '88',
    oxygen: '97',
    bloodSugar: '110',
    weight: '58',
    notes: 'Elevated blood pressure. Requires clinical review.',
    status: 'Abnormal',
    recordedBy: 'Nurse Rahim'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    room: 'B-204',
    date: '2026-12-23',
    time: '10:00',
    systolic: '125',
    diastolic: '82',
    temperature: '36.7',
    pulse: '72',
    oxygen: '98',
    bloodSugar: '102',
    weight: '70',
    notes: 'Routine health observation.',
    status: 'Normal',
    recordedBy: 'Nurse Karim'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    room: 'C-301',
    date: '2026-12-23',
    time: '11:00',
    systolic: '118',
    diastolic: '78',
    temperature: '37.8',
    pulse: '105',
    oxygen: '94',
    bloodSugar: '115',
    weight: '54',
    notes: 'Temperature and pulse require clinical review.',
    status: 'Pending Review',
    recordedBy: 'Nurse Karim'
  }
]

// ======================================
// EMPTY FORM
// ======================================

const emptyForm: Omit<Observation, 'id'> = {
  resident: '',
  room: '',
  date: '',
  time: '',
  systolic: '',
  diastolic: '',
  temperature: '',
  pulse: '',
  oxygen: '',
  bloodSugar: '',
  weight: '',
  notes: '',
  status: 'Pending Review',
  recordedBy: ''
}

// ======================================
// STATUS EVALUATION
// These are configurable demo flags,
// NOT clinical diagnostic thresholds.
// ======================================

function evaluateObservation(
  observation: Omit<Observation, 'id' | 'status'>
): ObservationStatus {

  const systolic = Number(observation.systolic)
  const diastolic = Number(observation.diastolic)
  const temperature = Number(observation.temperature)
  const pulse = Number(observation.pulse)
  const oxygen = Number(observation.oxygen)

  const abnormal =
    (systolic > 0 && (systolic >= 140 || systolic < 90)) ||
    (diastolic > 0 && (diastolic >= 90 || diastolic < 60)) ||
    (temperature > 0 && (temperature >= 38 || temperature < 35)) ||
    (pulse > 0 && (pulse > 100 || pulse < 60)) ||
    (oxygen > 0 && oxygen < 95)

  return abnormal ? 'Pending Review' : 'Normal'
}

// ======================================
// MAIN COMPONENT
// ======================================

export default function NurseHealthObservations() {

  const [observations, setObservations] = useState<Observation[]>(() => {
    try {
      const saved = localStorage.getItem('oldhome_health_observations')
      return saved ? JSON.parse(saved) : initialObservations
    } catch {
      return initialObservations
    }
  })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Observation | null>(null)

  const [form, setForm] = useState({ ...emptyForm })

  // SAVE DATA

  useEffect(() => {
    localStorage.setItem(
      'oldhome_health_observations',
      JSON.stringify(observations)
    )
  }, [observations])

  // STATISTICS

  const normalCount = observations.filter(
    item => item.status === 'Normal'
  ).length

  const abnormalCount = observations.filter(
    item => item.status === 'Abnormal'
  ).length

  const pendingCount = observations.filter(
    item => item.status === 'Pending Review'
  ).length

  // SEARCH AND FILTER

  const filteredObservations = useMemo(() => {

    return observations.filter(item => {

      const query = search.toLowerCase()

      const matchesSearch =
        `${item.resident} ${item.room} ${item.recordedBy}`
          .toLowerCase()
          .includes(query)

      const matchesStatus =
        statusFilter === 'All' ||
        item.status === statusFilter

      return matchesSearch && matchesStatus

    })

  }, [observations, search, statusFilter])

  // ADD

  const openAdd = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5)
    })
    setShowForm(true)
  }

  // EDIT

  const openEdit = (item: Observation) => {

    setEditing(item.id)

    setForm({
      resident: item.resident,
      room: item.room,
      date: item.date,
      time: item.time,
      systolic: item.systolic,
      diastolic: item.diastolic,
      temperature: item.temperature,
      pulse: item.pulse,
      oxygen: item.oxygen,
      bloodSugar: item.bloodSugar,
      weight: item.weight,
      notes: item.notes,
      status: item.status,
      recordedBy: item.recordedBy
    })

    setShowForm(true)
  }

  // SAVE OBSERVATION

  const saveObservation = (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault()

    const evaluatedStatus = evaluateObservation(form)

    if (editing !== null) {

      setObservations(previous =>
        previous.map(item =>
          item.id === editing
            ? {
                ...form,
                id: editing,
                status:
                  evaluatedStatus === 'Pending Review'
                    ? evaluatedStatus
                    : form.status
              }
            : item
        )
      )

    } else {

      setObservations(previous => [
        {
          ...form,
          id: Date.now(),
          status: evaluatedStatus
        },
        ...previous
      ])

    }

    setShowForm(false)
    setEditing(null)
    setForm({ ...emptyForm })
  }

  // DELETE

  const deleteObservation = (id: number) => {

    const confirmed = window.confirm(
      'Are you sure you want to delete this observation?'
    )

    if (confirmed) {

      setObservations(previous =>
        previous.filter(item => item.id !== id)
      )

      if (viewing?.id === id) {
        setViewing(null)
      }

    }
  }

  // UPDATE STATUS

  const updateStatus = (
    id: number,
    status: ObservationStatus
  ) => {

    setObservations(previous =>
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

  // DATE FORMAT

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
  // UI
  // ======================================

  return (

    <div className="nho-page">

      {/* PAGE HEADING */}

      <div className="nho-heading">

        <div>

          <span className="nho-kicker">
            RESIDENT HEALTH MONITORING
          </span>

          <h1>Health Observations</h1>

          <p>
            Record, monitor and review residents' vital signs.
          </p>

        </div>

        <button
          className="nho-add-button"
          onClick={openAdd}
        >
          <Plus size={17} />
          Add Observation
        </button>

      </div>

      {/* STATISTICS */}

      <div className="nho-stats-grid">

        <div className="nho-stat-card">

          <div className="nho-stat-icon">
            <Activity size={22} />
          </div>

          <div>
            <span>Total Observations</span>
            <strong>{observations.length}</strong>
            <small>All recorded entries</small>
          </div>

        </div>

        <div className="nho-stat-card">

          <div className="nho-stat-icon normal-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Normal</span>
            <strong>{normalCount}</strong>
            <small>Within configured demo ranges</small>
          </div>

        </div>

        <div className="nho-stat-card">

          <div className="nho-stat-icon abnormal-icon">
            <AlertCircle size={22} />
          </div>

          <div>
            <span>Abnormal</span>
            <strong>{abnormalCount}</strong>
            <small>Flagged entries</small>
          </div>

        </div>

        <div className="nho-stat-card">

          <div className="nho-stat-icon pending-icon">
            <Clock size={22} />
          </div>

          <div>
            <span>Pending Review</span>
            <strong>{pendingCount}</strong>
            <small>Awaiting review</small>
          </div>

        </div>

      </div>

      {/* OBSERVATIONS TABLE */}

      <section className="nho-panel">

        <div className="nho-toolbar">

          <div>
            <h2>Observation Records</h2>
            <p>
              {filteredObservations.length} records found
            </p>
          </div>

          <div className="nho-filters">

            <label className="nho-search">

              <Search size={17} />

              <input
                type="search"
                placeholder="Search resident or room..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

            </label>

            <label className="nho-filter">

              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Normal">Normal</option>
                <option value="Abnormal">Abnormal</option>
                <option value="Pending Review">Pending Review</option>
              </select>

            </label>

          </div>

        </div>

        {/* TABLE */}

        <div className="nho-table-wrap">

          <table className="nho-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>BLOOD PRESSURE</th>
                <th>TEMPERATURE</th>
                <th>PULSE</th>
                <th>SpO₂</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredObservations.map(item => (

                <tr key={item.id}>

                  <td>
                    <div className="nho-person">

                      <div className="nho-avatar">
                        {item.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{item.resident}</strong>
                        <span>{item.room}</span>
                      </div>

                    </div>
                  </td>

                  <td>
                    {item.systolic}/{item.diastolic} mmHg
                  </td>

                  <td>{item.temperature} °C</td>

                  <td>{item.pulse} bpm</td>

                  <td>{item.oxygen}%</td>

                  <td>{formatDate(item.date)}</td>

                  <td>
                    <span className={`nho-status ${item.status.toLowerCase().replace(' ', '-')}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="nho-actions">

                      <button
                        title="View details"
                        onClick={() => setViewing(item)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        title="Edit observation"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        title="Delete observation"
                        className="nho-delete"
                        onClick={() => deleteObservation(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredObservations.length === 0 && (

            <div className="nho-empty">
              <Activity size={36} />
              <strong>No observations found</strong>
              <span>Try another search or add an observation.</span>
            </div>

          )}

        </div>

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (

        <div
          className="nho-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="nho-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nho-modal-heading">

              <div>
                <span className="nho-kicker">
                  HEALTH MONITORING
                </span>

                <h2>
                  {editing !== null
                    ? 'Edit Observation'
                    : 'Add New Observation'}
                </h2>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>

            </div>

            <form onSubmit={saveObservation}>

              <div className="nho-form-grid">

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
                  Observation Date *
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
                  Observation Time *
                  <input
                    type="time"
                    required
                    value={form.time}
                    onChange={e =>
                      setForm({ ...form, time: e.target.value })
                    }
                  />
                </label>

                <div className="nho-section-label nho-full-field">
                  <HeartPulse size={17} />
                  Vital Signs
                </div>

                <label>
                  Systolic BP (mmHg)
                  <input
                    type="number"
                    min="1"
                    value={form.systolic}
                    onChange={e =>
                      setForm({ ...form, systolic: e.target.value })
                    }
                    placeholder="e.g. 120"
                  />
                </label>

                <label>
                  Diastolic BP (mmHg)
                  <input
                    type="number"
                    min="1"
                    value={form.diastolic}
                    onChange={e =>
                      setForm({ ...form, diastolic: e.target.value })
                    }
                    placeholder="e.g. 80"
                  />
                </label>

                <label>
                  Temperature (°C)
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={form.temperature}
                    onChange={e =>
                      setForm({ ...form, temperature: e.target.value })
                    }
                    placeholder="e.g. 36.8"
                  />
                </label>

                <label>
                  Pulse Rate (bpm)
                  <input
                    type="number"
                    min="1"
                    value={form.pulse}
                    onChange={e =>
                      setForm({ ...form, pulse: e.target.value })
                    }
                    placeholder="e.g. 76"
                  />
                </label>

                <label>
                  Oxygen Saturation (SpO₂ %)
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={form.oxygen}
                    onChange={e =>
                      setForm({ ...form, oxygen: e.target.value })
                    }
                    placeholder="e.g. 98"
                  />
                </label>

                <label>
                  Blood Sugar (mg/dL)
                  <input
                    type="number"
                    min="1"
                    value={form.bloodSugar}
                    onChange={e =>
                      setForm({ ...form, bloodSugar: e.target.value })
                    }
                    placeholder="e.g. 105"
                  />
                </label>

                <label>
                  Weight (kg)
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={form.weight}
                    onChange={e =>
                      setForm({ ...form, weight: e.target.value })
                    }
                    placeholder="e.g. 65"
                  />
                </label>

                <label>
                  Recorded By *
                  <input
                    required
                    value={form.recordedBy}
                    onChange={e =>
                      setForm({ ...form, recordedBy: e.target.value })
                    }
                    placeholder="Nurse name"
                  />
                </label>

                <label className="nho-full-field">
                  Notes / Observations
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Additional observations..."
                  />
                </label>

              </div>

              <div className="nho-modal-actions">

                <button
                  type="button"
                  className="nho-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="nho-save"
                >
                  <Plus size={16} />
                  {editing !== null
                    ? 'Save Changes'
                    : 'Save Observation'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* OBSERVATION DETAILS */}

      {viewing && (

        <div
          className="nho-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="nho-modal nho-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nho-modal-heading">

              <div>
                <span className="nho-kicker">
                  RESIDENT HEALTH RECORD
                </span>

                <h2>Observation Details</h2>
              </div>

              <button onClick={() => setViewing(null)}>
                <X size={20} />
              </button>

            </div>

            <div className="nho-detail-header">

              <div className="nho-detail-avatar">
                <UserRound size={25} />
              </div>

              <div>
                <h3>{viewing.resident}</h3>
                <span>{viewing.room}</span>
              </div>

            </div>

            <div className="nho-detail-grid">

              <Detail label="Blood Pressure" value={`${viewing.systolic || '—'}/${viewing.diastolic || '—'} mmHg`} />

              <Detail label="Temperature" value={`${viewing.temperature || '—'} °C`} />

              <Detail label="Pulse Rate" value={`${viewing.pulse || '—'} bpm`} />

              <Detail label="Oxygen Saturation" value={`${viewing.oxygen || '—'}%`} />

              <Detail label="Blood Sugar" value={`${viewing.bloodSugar || '—'} mg/dL`} />

              <Detail label="Weight" value={`${viewing.weight || '—'} kg`} />

              <Detail label="Date" value={formatDate(viewing.date)} />

              <Detail label="Time" value={viewing.time} />

              <Detail label="Recorded By" value={viewing.recordedBy} />

              <Detail label="Status" value={viewing.status} />

              <div className="nho-detail-item nho-full-field">
                <span>Notes</span>
                <strong>
                  {viewing.notes || 'No additional notes'}
                </strong>
              </div>

            </div>

            <div className="nho-review-actions">

              {viewing.status === 'Pending Review' && (

                <button
                  className="nho-review-button"
                  onClick={() =>
                    updateStatus(viewing.id, 'Abnormal')
                  }
                >
                  Confirm Abnormal Flag
                </button>

              )}

              {viewing.status !== 'Normal' && (

                <button
                  className="nho-normal-button"
                  onClick={() =>
                    updateStatus(viewing.id, 'Normal')
                  }
                >
                  Mark Reviewed
                </button>

              )}

              <button
                className="nho-close-button"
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

    <div className="nho-detail-item">

      <span>{label}</span>

      <strong>{value}</strong>

    </div>

  )

}
