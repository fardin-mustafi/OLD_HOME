
import { useMemo, useState, type FormEvent } from 'react'
import {
  Search,
  Plus,
  FileText,
  UserRound,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter,
  Stethoscope,
  Activity,
  ClipboardList
} from 'lucide-react'

import './NurseMedicalRecords.css'

interface MedicalRecord {
  id: number
  resident: string
  room: string
  date: string
  type: string
  diagnosis: string
  doctor: string
  treatment: string
  notes: string
  status: string
}

const initialRecords: MedicalRecord[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    room: 'A-101',
    date: '2026-12-20',
    type: 'General Checkup',
    diagnosis: 'Hypertension',
    doctor: 'Dr. Rahman',
    treatment: 'Regular blood pressure monitoring',
    notes: 'Patient is responding well to prescribed treatment.',
    status: 'Ongoing'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    room: 'A-102',
    date: '2026-12-19',
    type: 'Follow-up',
    diagnosis: 'Type 2 Diabetes',
    doctor: 'Dr. Ahmed',
    treatment: 'Blood glucose monitoring and dietary management',
    notes: 'Continue regular glucose monitoring.',
    status: 'Ongoing'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    room: 'B-204',
    date: '2026-12-17',
    type: 'Emergency',
    diagnosis: 'Respiratory Infection',
    doctor: 'Dr. Hasan',
    treatment: 'Medical assessment and prescribed medication',
    notes: 'Requires regular observation.',
    status: 'Under Review'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    room: 'C-301',
    date: '2026-12-15',
    type: 'General Checkup',
    diagnosis: 'Joint Pain',
    doctor: 'Dr. Karim',
    treatment: 'Pain management and mobility assessment',
    notes: 'Condition currently stable.',
    status: 'Completed'
  },
  {
    id: 5,
    resident: 'Abdur Rahman',
    room: 'B-205',
    date: '2026-12-12',
    type: 'Follow-up',
    diagnosis: 'Routine Health Assessment',
    doctor: 'Dr. Rahman',
    treatment: 'Routine health assessment',
    notes: 'Follow-up completed.',
    status: 'Completed'
  }
]

const emptyForm: Omit<MedicalRecord, 'id'> = {
  resident: '',
  room: '',
  date: '',
  type: 'General Checkup',
  diagnosis: '',
  doctor: '',
  treatment: '',
  notes: '',
  status: 'Ongoing'
}

export default function NurseMedicalRecords() {
  const [records, setRecords] = useState<MedicalRecord[]>(initialRecords)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<MedicalRecord | null>(null)

  const [form, setForm] = useState({ ...emptyForm })

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim()

    return records.filter(record => {
      const matchesSearch = [
        record.resident,
        record.room,
        record.diagnosis,
        record.doctor
      ].some(value => value.toLowerCase().includes(query))

      const matchesType =
        typeFilter === 'All' || record.type === typeFilter

      const matchesStatus =
        statusFilter === 'All' || record.status === statusFilter

      return matchesSearch && matchesType && matchesStatus
    })
  }, [records, search, typeFilter, statusFilter])

  const ongoingCount = records.filter(
    record => record.status === 'Ongoing'
  ).length

  const completedCount = records.filter(
    record => record.status === 'Completed'
  ).length

  const openAdd = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  const openEdit = (record: MedicalRecord) => {
    setEditing(record.id)

    setForm({
      resident: record.resident,
      room: record.room,
      date: record.date,
      type: record.type,
      diagnosis: record.diagnosis,
      doctor: record.doctor,
      treatment: record.treatment,
      notes: record.notes,
      status: record.status
    })

    setShowForm(true)
  }

  const saveRecord = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (editing !== null) {
      setRecords(previous =>
        previous.map(record =>
          record.id === editing
            ? { ...form, id: editing }
            : record
        )
      )
    } else {
      setRecords(previous => [
        { ...form, id: Date.now() },
        ...previous
      ])
    }

    setShowForm(false)
    setEditing(null)
    setForm({ ...emptyForm })
  }

  const deleteRecord = (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this medical record?'
    )

    if (confirmed) {
      setRecords(previous =>
        previous.filter(record => record.id !== id)
      )

      if (viewing?.id === id) {
        setViewing(null)
      }
    }
  }

  const formatDate = (date: string) => {
    if (!date) return 'Not available'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="nmr-page">

      {/* HEADER */}

      <div className="nmr-heading">

        <div>
          <span className="nmr-kicker">
            NURSING CARE MANAGEMENT
          </span>

          <h1>Medical Records</h1>

          <p>
            Maintain and review resident medical history and treatment records.
          </p>
        </div>

        <button className="nmr-add-button" onClick={openAdd}>
          <Plus size={17} />
          Add Medical Record
        </button>

      </div>

      {/* STATISTICS */}

      <div className="nmr-stats-grid">

        <div className="nmr-stat-card">
          <div className="nmr-stat-icon">
            <FileText size={22} />
          </div>
          <div>
            <span>Total Records</span>
            <strong>{records.length}</strong>
            <small>All medical records</small>
          </div>
        </div>

        <div className="nmr-stat-card">
          <div className="nmr-stat-icon">
            <Activity size={22} />
          </div>
          <div>
            <span>Ongoing Cases</span>
            <strong>{ongoingCount}</strong>
            <small>Currently under care</small>
          </div>
        </div>

        <div className="nmr-stat-card">
          <div className="nmr-stat-icon">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
            <small>Completed treatments</small>
          </div>
        </div>

        <div className="nmr-stat-card">
          <div className="nmr-stat-icon">
            <Stethoscope size={22} />
          </div>
          <div>
            <span>Under Review</span>
            <strong>
              {records.filter(r => r.status === 'Under Review').length}
            </strong>
            <small>Requires follow-up</small>
          </div>
        </div>

      </div>

      {/* RECORD TABLE */}

      <section className="nmr-panel">

        <div className="nmr-toolbar">

          <div>
            <h2>All Medical Records</h2>
            <p>{filteredRecords.length} records found</p>
          </div>

          <div className="nmr-filters">

            <label className="nmr-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search resident, diagnosis..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="nmr-filter">
              <Filter size={15} />
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="General Checkup">General Checkup</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Emergency">Emergency</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="nmr-filter">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Under Review">Under Review</option>
              </select>
            </label>

          </div>

        </div>

        <div className="nmr-table-wrap">

          <table className="nmr-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>RECORD DATE</th>
                <th>RECORD TYPE</th>
                <th>DIAGNOSIS</th>
                <th>DOCTOR</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredRecords.map(record => (
                <tr key={record.id}>

                  <td>
                    <div className="nmr-person">
                      <div className="nmr-avatar">
                        {record.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{record.resident}</strong>
                        <span>{record.room}</span>
                      </div>
                    </div>
                  </td>

                  <td>{formatDate(record.date)}</td>

                  <td>
                    <span className="nmr-type">
                      {record.type}
                    </span>
                  </td>

                  <td>{record.diagnosis}</td>

                  <td>{record.doctor}</td>

                  <td>
                    <span className={`nmr-status ${
                      record.status === 'Ongoing'
                        ? 'ongoing'
                        : record.status === 'Completed'
                          ? 'completed'
                          : 'review'
                    }`}>
                      {record.status}
                    </span>
                  </td>

                  <td>
                    <div className="nmr-actions">

                      <button
                        title="View"
                        onClick={() => setViewing(record)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit"
                        onClick={() => openEdit(record)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete"
                        className="nmr-delete"
                        onClick={() => deleteRecord(record.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredRecords.length === 0 && (
            <div className="nmr-empty">
              <FileText size={36} />
              <strong>No medical records found</strong>
              <span>Try another search or filter.</span>
            </div>
          )}

        </div>

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="nmr-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="nmr-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nmr-modal-heading">
              <div>
                <span className="nmr-kicker">MEDICAL INFORMATION</span>
                <h2>
                  {editing !== null
                    ? 'Edit Medical Record'
                    : 'Add Medical Record'}
                </h2>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveRecord}>

              <div className="nmr-form-grid">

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
                  Record Date *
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
                  Record Type *
                  <select
                    value={form.type}
                    onChange={e =>
                      setForm({ ...form, type: e.target.value })
                    }
                  >
                    <option>General Checkup</option>
                    <option>Follow-up</option>
                    <option>Emergency</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Diagnosis *
                  <input
                    required
                    value={form.diagnosis}
                    onChange={e =>
                      setForm({ ...form, diagnosis: e.target.value })
                    }
                    placeholder="Enter diagnosis"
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
                    placeholder="Doctor's name"
                  />
                </label>

                <label className="nmr-full-field">
                  Treatment / Medication *
                  <textarea
                    required
                    rows={3}
                    value={form.treatment}
                    onChange={e =>
                      setForm({ ...form, treatment: e.target.value })
                    }
                    placeholder="Describe prescribed treatment"
                  />
                </label>

                <label className="nmr-full-field">
                  Clinical Notes
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Additional medical notes"
                  />
                </label>

                <label>
                  Record Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Ongoing</option>
                    <option>Completed</option>
                    <option>Under Review</option>
                  </select>
                </label>

              </div>

              <div className="nmr-modal-actions">

                <button
                  type="button"
                  className="nmr-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="nmr-save">
                  <Plus size={16} />
                  {editing !== null ? 'Save Changes' : 'Add Record'}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* VIEW DETAILS */}

      {viewing && (
        <div
          className="nmr-backdrop"
          onClick={() => setViewing(null)}
        >
          <div
            className="nmr-modal nmr-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nmr-modal-heading">
              <div>
                <span className="nmr-kicker">MEDICAL HISTORY</span>
                <h2>Record Details</h2>
              </div>

              <button onClick={() => setViewing(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="nmr-detail-header">
              <div className="nmr-detail-avatar">
                <UserRound size={25} />
              </div>

              <div>
                <h3>{viewing.resident}</h3>
                <span>{viewing.room} · Record #{viewing.id}</span>
              </div>
            </div>

            <div className="nmr-detail-grid">

              <Detail label="Record Date" value={formatDate(viewing.date)} />
              <Detail label="Record Type" value={viewing.type} />
              <Detail label="Diagnosis" value={viewing.diagnosis} />
              <Detail label="Doctor" value={viewing.doctor} />
              <Detail label="Status" value={viewing.status} />

              <div className="nmr-detail-item nmr-full-field">
                <span>Treatment / Medication</span>
                <strong>{viewing.treatment}</strong>
              </div>

              <div className="nmr-detail-item nmr-full-field">
                <span>Clinical Notes</span>
                <strong>{viewing.notes || 'No additional notes'}</strong>
              </div>

            </div>

            <button
              className="nmr-close-details"
              onClick={() => setViewing(null)}
            >
              Close Record
            </button>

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
    <div className="nmr-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
