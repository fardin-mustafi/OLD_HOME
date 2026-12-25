
import './MedicalRecords.css'
import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  ClipboardList,
  Activity,
  Clock,
  HeartPulse,
  Filter,
  CalendarDays,
  UserRound,
  Stethoscope,
  FileText,
  CheckCircle2
} from 'lucide-react'

type MedicalRecord = {
  id: number
  resident: string
  residentId: string
  room: string
  diagnosis: string
  doctor: string
  treatment: string
  notes: string
  date: string
  status: 'Ongoing' | 'Completed' | 'Critical'
}

const initialRecords: MedicalRecord[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    residentId: 'RES-001',
    room: 'A-101',
    diagnosis: 'Hypertension',
    doctor: 'Dr. Ahmed',
    treatment: 'Regular blood pressure monitoring',
    notes: 'Blood pressure is stable. Continue prescribed treatment.',
    date: '2026-12-20',
    status: 'Ongoing'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    residentId: 'RES-002',
    room: 'A-102',
    diagnosis: 'Type 2 Diabetes',
    doctor: 'Dr. Sarah',
    treatment: 'Blood glucose monitoring and medication',
    notes: 'Monitor glucose level regularly.',
    date: '2026-12-19',
    status: 'Ongoing'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    residentId: 'RES-003',
    room: 'B-204',
    diagnosis: 'Respiratory Infection',
    doctor: 'Dr. Rahman',
    treatment: 'Prescribed treatment and follow-up',
    notes: 'Follow-up required. Monitor respiratory symptoms.',
    date: '2026-12-18',
    status: 'Critical'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    residentId: 'RES-004',
    room: 'C-301',
    diagnosis: 'Arthritis',
    doctor: 'Dr. Ahmed',
    treatment: 'Pain management and physiotherapy',
    notes: 'Mobility improving with regular exercise.',
    date: '2026-12-15',
    status: 'Completed'
  },
  {
    id: 5,
    resident: 'Robert Wilson',
    residentId: 'RES-005',
    room: 'C-302',
    diagnosis: 'Routine Health Checkup',
    doctor: 'Dr. Sarah',
    treatment: 'Routine health assessment',
    notes: 'No significant concerns recorded.',
    date: '2026-12-12',
    status: 'Completed'
  }
]

const emptyForm = {
  resident: '',
  residentId: '',
  room: '',
  diagnosis: '',
  doctor: '',
  treatment: '',
  notes: '',
  date: new Date().toISOString().slice(0, 10),
  status: 'Ongoing' as MedicalRecord['status']
}

export default function MedicalRecords() {
  const [records, setRecords] = useState(initialRecords)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [selectedRecord, setSelectedRecord] =
    useState<MedicalRecord | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const text = [
        record.resident,
        record.residentId,
        record.room,
        record.diagnosis,
        record.doctor
      ].join(' ').toLowerCase()

      const matchesSearch = text.includes(search.toLowerCase())
      const matchesStatus =
        statusFilter === 'All' || record.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [records, search, statusFilter])

  const ongoing = records.filter(r => r.status === 'Ongoing').length
  const completed = records.filter(r => r.status === 'Completed').length
  const critical = records.filter(r => r.status === 'Critical').length

  function openAddModal() {
    setEditingId(null)
    setForm({ ...emptyForm, date: new Date().toISOString().slice(0, 10) })
    setError('')
    setShowModal(true)
  }

  function openEditModal(record: MedicalRecord) {
    setEditingId(record.id)
    setForm({
      resident: record.resident,
      residentId: record.residentId,
      room: record.room,
      diagnosis: record.diagnosis,
      doctor: record.doctor,
      treatment: record.treatment,
      notes: record.notes,
      date: record.date,
      status: record.status
    })
    setError('')
    setShowModal(true)
  }

  function closeFormModal() {
    setShowModal(false)
    setEditingId(null)
    setError('')
  }

  function saveRecord(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (
      !form.resident.trim() ||
      !form.residentId.trim() ||
      !form.diagnosis.trim() ||
      !form.doctor.trim()
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (editingId !== null) {
      setRecords(previous =>
        previous.map(record =>
          record.id === editingId
            ? { ...form, id: editingId }
            : record
        )
      )
    } else {
      const newRecord: MedicalRecord = {
        ...form,
        id: Date.now()
      }

      setRecords(previous => [newRecord, ...previous])
    }

    closeFormModal()
    setForm(emptyForm)
  }

  function deleteRecord(id: number) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this medical record?'
    )

    if (!confirmed) return

    setRecords(previous =>
      previous.filter(record => record.id !== id)
    )

    if (selectedRecord?.id === id) {
      setSelectedRecord(null)
    }
  }

  function statusClass(status: MedicalRecord['status']) {
    if (status === 'Completed') return 'medical-status completed'
    if (status === 'Critical') return 'medical-status critical'
    return 'medical-status ongoing'
  }

  return (
    <div className="medical-page">

      {/* PAGE HEADER */}
      <div className="medical-welcome">
        <div>
          <span className="medical-kicker">
            RESIDENT HEALTHCARE
          </span>

          <h2>Medical Records</h2>

          <p>
            Manage resident medical history, diagnosis and treatment records.
          </p>
        </div>

        <button
          className="medical-add-button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Medical Record
        </button>
      </div>

      {/* STATISTICS */}
      <section className="medical-stats">

        <div className="medical-stat-card">
          <div className="medical-stat-icon green">
            <ClipboardList />
          </div>
          <span>Total Records</span>
          <strong>{records.length}</strong>
          <small>All medical records</small>
        </div>

        <div className="medical-stat-card">
          <div className="medical-stat-icon blue">
            <Activity />
          </div>
          <span>Ongoing Cases</span>
          <strong>{ongoing}</strong>
          <small>Currently under treatment</small>
        </div>

        <div className="medical-stat-card">
          <div className="medical-stat-icon orange">
            <HeartPulse />
          </div>
          <span>Critical Cases</span>
          <strong>{critical}</strong>
          <small>Require close attention</small>
        </div>

        <div className="medical-stat-card">
          <div className="medical-stat-icon purple">
            <CheckCircle2 />
          </div>
          <span>Completed</span>
          <strong>{completed}</strong>
          <small>Completed treatments</small>
        </div>

      </section>

      {/* MEDICAL HISTORY TABLE */}
      <section className="medical-panel">

        <div className="medical-panel-heading">
          <div>
            <h3>Medical History</h3>
            <p>Resident diagnosis and treatment information</p>
          </div>

          <div className="medical-record-count">
            {filteredRecords.length} Records
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="medical-toolbar">

          <label className="medical-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search resident, diagnosis, doctor..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </label>

          <label className="medical-filter">
            <Filter size={17} />

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Critical">Critical</option>
            </select>
          </label>

        </div>

        {/* TABLE */}
        <div className="medical-table-wrap">

          <table className="medical-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>DIAGNOSIS</th>
                <th>DOCTOR</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredRecords.map(record => (

                <tr key={record.id}>

                  <td>
                    <div className="medical-resident">
                      <div className="medical-avatar">
                        {record.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{record.resident}</strong>
                        <span>
                          {record.residentId} · {record.room || 'No room'}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong className="medical-diagnosis">
                      {record.diagnosis}
                    </strong>
                  </td>

                  <td>{record.doctor}</td>

                  <td>{record.date}</td>

                  <td>
                    <span className={statusClass(record.status)}>
                      {record.status}
                    </span>
                  </td>

                  <td>
                    <div className="medical-actions">

                      <button
                        type="button"
                        title="View record"
                        aria-label="View record"
                        onClick={() => setSelectedRecord(record)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit record"
                        aria-label="Edit record"
                        onClick={() => openEditModal(record)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete record"
                        aria-label="Delete record"
                        className="medical-delete"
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
            <div className="medical-empty">
              <FileText size={35} />
              <strong>No medical records found</strong>
              <span>Try changing your search or filter.</span>
            </div>
          )}

        </div>

      </section>

      {/* PRIVACY NOTE */}
      <div className="medical-footer-note">
        <HeartPulse size={17} />
        Resident healthcare information should be handled confidentially.
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (

        <div
          className="medical-modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              closeFormModal()
            }
          }}
        >

          <div className="medical-modal">

            <div className="medical-modal-heading">
              <div>
                <span>RESIDENT HEALTHCARE</span>
                <h3>
                  {editingId !== null
                    ? 'Edit Medical Record'
                    : 'Add Medical Record'}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeFormModal}
                aria-label="Close modal"
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveRecord}>

              <div className="medical-form-grid">

                <label>
                  Resident Name *
                  <input
                    value={form.resident}
                    onChange={e =>
                      setForm({ ...form, resident: e.target.value })
                    }
                    placeholder="Enter resident name"
                    required
                  />
                </label>

                <label>
                  Resident ID *
                  <input
                    value={form.residentId}
                    onChange={e =>
                      setForm({ ...form, residentId: e.target.value })
                    }
                    placeholder="e.g. RES-001"
                    required
                  />
                </label>

                <label>
                  Room Number
                  <input
                    value={form.room}
                    onChange={e =>
                      setForm({ ...form, room: e.target.value })
                    }
                    placeholder="e.g. A-101"
                  />
                </label>

                <label>
                  Diagnosis *
                  <input
                    value={form.diagnosis}
                    onChange={e =>
                      setForm({ ...form, diagnosis: e.target.value })
                    }
                    placeholder="Enter diagnosis"
                    required
                  />
                </label>

                <label>
                  Doctor Name *
                  <input
                    value={form.doctor}
                    onChange={e =>
                      setForm({ ...form, doctor: e.target.value })
                    }
                    placeholder="Enter doctor name"
                    required
                  />
                </label>

                <label>
                  Record Date
                  <input
                    type="date"
                    value={form.date}
                    onChange={e =>
                      setForm({ ...form, date: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Treatment
                  <input
                    value={form.treatment}
                    onChange={e =>
                      setForm({ ...form, treatment: e.target.value })
                    }
                    placeholder="Treatment details"
                  />
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as MedicalRecord['status']
                      })
                    }
                  >
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                    <option value="Critical">Critical</option>
                  </select>
                </label>

                <label className="medical-full-field">
                  Clinical Notes
                  <textarea
                    rows={4}
                    value={form.notes}
                    onChange={e =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Enter relevant clinical notes..."
                  />
                </label>

              </div>

              {error && (
                <p className="medical-form-error">{error}</p>
              )}

              <div className="medical-modal-actions">

                <button
                  type="button"
                  className="medical-cancel-button"
                  onClick={closeFormModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="medical-save-button"
                >
                  {editingId !== null
                    ? 'Save Changes'
                    : 'Save Medical Record'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* VIEW DETAILS MODAL */}
      {selectedRecord && (

        <div
          className="medical-modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setSelectedRecord(null)
            }
          }}
        >

          <div className="medical-modal medical-view-modal">

            <div className="medical-modal-heading">
              <div>
                <span>MEDICAL HISTORY</span>
                <h3>Record Details</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close details"
              >
                <X />
              </button>
            </div>

            <div className="medical-detail-header">
              <div className="medical-avatar large">
                {selectedRecord.resident.charAt(0)}
              </div>

              <div>
                <h3>{selectedRecord.resident}</h3>
                <span>
                  {selectedRecord.residentId} · {selectedRecord.room}
                </span>
              </div>
            </div>

            <div className="medical-detail-grid">

              <Detail
                icon={<Stethoscope />}
                label="Diagnosis"
                value={selectedRecord.diagnosis}
              />

              <Detail
                icon={<UserRound />}
                label="Doctor"
                value={selectedRecord.doctor}
              />

              <Detail
                icon={<CalendarDays />}
                label="Record Date"
                value={selectedRecord.date}
              />

              <Detail
                icon={<Clock />}
                label="Status"
                value={selectedRecord.status}
              />

            </div>

            <div className="medical-detail-section">
              <strong>Treatment</strong>
              <p>
                {selectedRecord.treatment || 'No treatment information.'}
              </p>
            </div>

            <div className="medical-detail-section">
              <strong>Clinical Notes</strong>
              <p>
                {selectedRecord.notes || 'No clinical notes available.'}
              </p>
            </div>

            <button
              type="button"
              className="medical-save-button medical-close-button"
              onClick={() => setSelectedRecord(null)}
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
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="medical-detail-item">
      <div className="medical-detail-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}
