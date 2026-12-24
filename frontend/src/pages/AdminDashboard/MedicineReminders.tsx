
import { useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Pill,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  UserRound,
  Filter,
  Activity,
  ClipboardList,
  HeartPulse
} from 'lucide-react'

import './MedicineReminders.css'

type MedicineStatus = 'Pending' | 'Given' | 'Missed'

type DoseTime =
  | 'Morning'
  | 'Afternoon'
  | 'Evening'
  | 'Night'

type Medicine = {
  id: number
  resident: string
  residentId: string
  room: string
  medicine: string
  dosage: string
  frequency: string
  doseTime: DoseTime
  scheduleTime: string
  startDate: string
  endDate: string
  instructions: string
  status: MedicineStatus
}

type MedicineForm = {
  resident: string
  residentId: string
  room: string
  medicine: string
  dosage: string
  frequency: string
  doseTime: DoseTime
  scheduleTime: string
  startDate: string
  endDate: string
  instructions: string
  status: MedicineStatus
}

const initialMedicines: Medicine[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    residentId: 'RES-001',
    room: 'A-101',
    medicine: 'Amlodipine',
    dosage: '5 mg',
    frequency: 'Once daily',
    doseTime: 'Morning',
    scheduleTime: '08:00',
    startDate: '2026-12-01',
    endDate: '2027-01-01',
    instructions: 'Take after breakfast.',
    status: 'Given'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    residentId: 'RES-002',
    room: 'A-102',
    medicine: 'Metformin',
    dosage: '500 mg',
    frequency: 'Twice daily',
    doseTime: 'Morning',
    scheduleTime: '08:30',
    startDate: '2026-12-01',
    endDate: '2027-01-01',
    instructions: 'Take with food.',
    status: 'Pending'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    residentId: 'RES-003',
    room: 'B-204',
    medicine: 'Azithromycin',
    dosage: '500 mg',
    frequency: 'Once daily',
    doseTime: 'Afternoon',
    scheduleTime: '13:00',
    startDate: '2026-12-18',
    endDate: '2026-12-25',
    instructions: 'Follow doctor prescription.',
    status: 'Missed'
  },
  {
    id: 4,
    resident: 'Ayesha Khatun',
    residentId: 'RES-004',
    room: 'C-301',
    medicine: 'Calcium Supplement',
    dosage: '500 mg',
    frequency: 'Once daily',
    doseTime: 'Evening',
    scheduleTime: '18:00',
    startDate: '2026-12-01',
    endDate: '2027-02-01',
    instructions: 'Take after dinner.',
    status: 'Pending'
  },
  {
    id: 5,
    resident: 'Robert Wilson',
    residentId: 'RES-005',
    room: 'C-302',
    medicine: 'Vitamin D3',
    dosage: '1000 IU',
    frequency: 'Once daily',
    doseTime: 'Night',
    scheduleTime: '21:00',
    startDate: '2026-12-10',
    endDate: '2027-01-10',
    instructions: 'Take as prescribed.',
    status: 'Given'
  }
]

const emptyForm: MedicineForm = {
  resident: '',
  residentId: '',
  room: '',
  medicine: '',
  dosage: '',
  frequency: 'Once daily',
  doseTime: 'Morning',
  scheduleTime: '08:00',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  instructions: '',
  status: 'Pending'
}

export default function MedicineReminders() {
  const [medicines, setMedicines] =
    useState<Medicine[]>(initialMedicines)

  const [search, setSearch] = useState('')

  const [statusFilter, setStatusFilter] = useState('All')

  const [timeFilter, setTimeFilter] = useState('All')

  const [showModal, setShowModal] = useState(false)

  const [selectedMedicine, setSelectedMedicine] =
    useState<Medicine | null>(null)

  const [editingId, setEditingId] =
    useState<number | null>(null)

  const [form, setForm] =
    useState<MedicineForm>(emptyForm)

  const [error, setError] = useState('')

  // SEARCH AND FILTER

  const filteredMedicines = useMemo(() => {
    return medicines.filter(item => {
      const text = [
        item.resident,
        item.residentId,
        item.room,
        item.medicine,
        item.dosage
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = text.includes(
        search.toLowerCase()
      )

      const matchesStatus =
        statusFilter === 'All' ||
        item.status === statusFilter

      const matchesTime =
        timeFilter === 'All' ||
        item.doseTime === timeFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesTime
      )
    })
  }, [
    medicines,
    search,
    statusFilter,
    timeFilter
  ])

  // STATISTICS

  const pending = medicines.filter(
    item => item.status === 'Pending'
  ).length

  const given = medicines.filter(
    item => item.status === 'Given'
  ).length

  const missed = medicines.filter(
    item => item.status === 'Missed'
  ).length

  // ADD MEDICINE

  function openAddModal() {
    setEditingId(null)

    setForm({
      ...emptyForm,
      startDate: new Date().toISOString().slice(0, 10)
    })

    setError('')
    setShowModal(true)
  }

  // EDIT MEDICINE

  function openEditModal(item: Medicine) {
    setEditingId(item.id)

    setForm({
      resident: item.resident,
      residentId: item.residentId,
      room: item.room,
      medicine: item.medicine,
      dosage: item.dosage,
      frequency: item.frequency,
      doseTime: item.doseTime,
      scheduleTime: item.scheduleTime,
      startDate: item.startDate,
      endDate: item.endDate,
      instructions: item.instructions,
      status: item.status
    })

    setError('')
    setShowModal(true)
  }

  // CLOSE MODAL

  function closeModal() {
    setShowModal(false)
    setEditingId(null)
    setError('')
  }

  // SAVE MEDICINE

  function saveMedicine(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (
      !form.resident.trim() ||
      !form.residentId.trim() ||
      !form.medicine.trim() ||
      !form.dosage.trim() ||
      !form.scheduleTime ||
      !form.startDate
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (
      form.endDate &&
      form.endDate < form.startDate
    ) {
      setError(
        'End date cannot be earlier than start date.'
      )
      return
    }

    if (editingId !== null) {
      setMedicines(previous =>
        previous.map(item =>
          item.id === editingId
            ? {
                ...form,
                id: editingId
              }
            : item
        )
      )
    } else {
      const newMedicine: Medicine = {
        ...form,
        id: Date.now()
      }

      setMedicines(previous => [
        newMedicine,
        ...previous
      ])
    }

    closeModal()
    setForm({ ...emptyForm })
  }

  // DELETE MEDICINE

  function deleteMedicine(id: number) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this medicine reminder?'
    )

    if (!confirmed) return

    setMedicines(previous =>
      previous.filter(item => item.id !== id)
    )

    if (selectedMedicine?.id === id) {
      setSelectedMedicine(null)
    }
  }

  // UPDATE STATUS

  function updateStatus(
    id: number,
    status: MedicineStatus
  ) {
    setMedicines(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status }
          : item
      )
    )

    setSelectedMedicine(previous =>
      previous?.id === id
        ? { ...previous, status }
        : previous
    )
  }

  // STATUS CLASS

  function statusClass(status: MedicineStatus) {
    if (status === 'Given') {
      return 'medicine-status given'
    }

    if (status === 'Missed') {
      return 'medicine-status missed'
    }

    return 'medicine-status pending'
  }

  return (
    <div className="medicine-page">

      {/* HEADER */}

      <div className="medicine-welcome">

        <div>
          <span className="medicine-kicker">
            RESIDENT MEDICATION CARE
          </span>

          <h2>Medicine Reminders</h2>

          <p>
            Manage medication schedules, dosage and resident medicine records.
          </p>
        </div>

        <button
          type="button"
          className="medicine-add-button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Medicine
        </button>

      </div>

      {/* STATISTICS */}

      <section className="medicine-stats">

        <div className="medicine-stat-card">

          <div className="medicine-stat-icon green">
            <Pill />
          </div>

          <span>Total Medicines</span>

          <strong>{medicines.length}</strong>

          <small>All scheduled medicines</small>

        </div>

        <div className="medicine-stat-card">

          <div className="medicine-stat-icon blue">
            <Clock />
          </div>

          <span>Pending Doses</span>

          <strong>{pending}</strong>

          <small>Awaiting administration</small>

        </div>

        <div className="medicine-stat-card">

          <div className="medicine-stat-icon purple">
            <CheckCircle2 />
          </div>

          <span>Doses Given</span>

          <strong>{given}</strong>

          <small>Marked as administered</small>

        </div>

        <div className="medicine-stat-card">

          <div className="medicine-stat-icon orange">
            <AlertCircle />
          </div>

          <span>Missed Doses</span>

          <strong>{missed}</strong>

          <small>Require staff attention</small>

        </div>

      </section>

      {/* MEDICINE TABLE */}

      <section className="medicine-panel">

        <div className="medicine-panel-heading">

          <div>
            <h3>Medication Schedule</h3>

            <p>
              Resident medicine and dosage information
            </p>
          </div>

          <div className="medicine-record-count">
            {filteredMedicines.length} Records
          </div>

        </div>

        {/* SEARCH AND FILTER */}

        <div className="medicine-toolbar">

          <label className="medicine-search">

            <Search size={18} />

            <input
              type="search"
              placeholder="Search resident or medicine..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </label>

          <label className="medicine-filter">

            <Filter size={17} />

            <select
              value={statusFilter}
              onChange={e =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Given">Given</option>
              <option value="Missed">Missed</option>
            </select>

          </label>

          <label className="medicine-filter">

            <Clock size={17} />

            <select
              value={timeFilter}
              onChange={e =>
                setTimeFilter(e.target.value)
              }
            >
              <option value="All">All Times</option>
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
              <option value="Night">Night</option>
            </select>

          </label>

        </div>

        {/* TABLE */}

        <div className="medicine-table-wrap">

          <table className="medicine-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>MEDICINE</th>
                <th>DOSAGE</th>
                <th>SCHEDULE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredMedicines.map(item => (

                <tr key={item.id}>

                  <td>

                    <div className="medicine-resident">

                      <div className="medicine-avatar">
                        {item.resident.charAt(0)}
                      </div>

                      <div>
                        <strong>{item.resident}</strong>

                        <span>
                          {item.residentId} · {item.room}
                        </span>
                      </div>

                    </div>

                  </td>

                  <td>

                    <div className="medicine-name">

                      <strong>{item.medicine}</strong>

                      <span>{item.frequency}</span>

                    </div>

                  </td>

                  <td>{item.dosage}</td>

                  <td>

                    <div className="medicine-time">

                      <strong>{item.scheduleTime}</strong>

                      <span>{item.doseTime}</span>

                    </div>

                  </td>

                  <td>

                    <span className={statusClass(item.status)}>
                      {item.status}
                    </span>

                  </td>

                  <td>

                    <div className="medicine-actions">

                      <button
                        type="button"
                        title="View medicine"
                        aria-label="View medicine"
                        onClick={() =>
                          setSelectedMedicine(item)
                        }
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit medicine"
                        aria-label="Edit medicine"
                        onClick={() =>
                          openEditModal(item)
                        }
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete medicine"
                        aria-label="Delete medicine"
                        className="medicine-delete"
                        onClick={() =>
                          deleteMedicine(item.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredMedicines.length === 0 && (

            <div className="medicine-empty">

              <Pill size={35} />

              <strong>No medicine records found</strong>

              <span>
                Try changing your search or filters.
              </span>

            </div>

          )}

        </div>

      </section>

      {/* FOOTER NOTE */}

      <div className="medicine-footer-note">

        <HeartPulse size={17} />

        Medication records must be handled confidentially
        by authorized care staff.

      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (

        <div
          className="medicine-modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              closeModal()
            }
          }}
        >

          <div className="medicine-modal">

            <div className="medicine-modal-heading">

              <div>
                <span>RESIDENT MEDICATION CARE</span>

                <h3>
                  {editingId !== null
                    ? 'Edit Medicine Reminder'
                    : 'Add Medicine Reminder'}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X />
              </button>

            </div>

            <form onSubmit={saveMedicine}>

              <div className="medicine-form-grid">

                <label>
                  Resident Name *

                  <input
                    value={form.resident}
                    onChange={e =>
                      setForm({
                        ...form,
                        resident: e.target.value
                      })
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
                      setForm({
                        ...form,
                        residentId: e.target.value
                      })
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
                      setForm({
                        ...form,
                        room: e.target.value
                      })
                    }
                    placeholder="e.g. A-101"
                  />
                </label>

                <label>
                  Medicine Name *

                  <input
                    value={form.medicine}
                    onChange={e =>
                      setForm({
                        ...form,
                        medicine: e.target.value
                      })
                    }
                    placeholder="Enter medicine name"
                    required
                  />
                </label>

                <label>
                  Dosage *

                  <input
                    value={form.dosage}
                    onChange={e =>
                      setForm({
                        ...form,
                        dosage: e.target.value
                      })
                    }
                    placeholder="e.g. 500 mg"
                    required
                  />
                </label>

                <label>
                  Frequency

                  <select
                    value={form.frequency}
                    onChange={e =>
                      setForm({
                        ...form,
                        frequency: e.target.value
                      })
                    }
                  >
                    <option>Once daily</option>
                    <option>Twice daily</option>
                    <option>Three times daily</option>
                    <option>Four times daily</option>
                    <option>As prescribed</option>
                  </select>
                </label>

                <label>
                  Dose Period

                  <select
                    value={form.doseTime}
                    onChange={e =>
                      setForm({
                        ...form,
                        doseTime: e.target.value as DoseTime
                      })
                    }
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </label>

                <label>
                  Schedule Time *

                  <input
                    type="time"
                    value={form.scheduleTime}
                    onChange={e =>
                      setForm({
                        ...form,
                        scheduleTime: e.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Start Date

                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e =>
                      setForm({
                        ...form,
                        startDate: e.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  End Date

                  <input
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={e =>
                      setForm({
                        ...form,
                        endDate: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Status

                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as MedicineStatus
                      })
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Given">Given</option>
                    <option value="Missed">Missed</option>
                  </select>
                </label>

                <label className="medicine-full-field">
                  Instructions

                  <textarea
                    rows={3}
                    value={form.instructions}
                    onChange={e =>
                      setForm({
                        ...form,
                        instructions: e.target.value
                      })
                    }
                    placeholder="Enter medicine instructions..."
                  />
                </label>

              </div>

              {error && (
                <p className="medicine-form-error">
                  {error}
                </p>
              )}

              <div className="medicine-modal-actions">

                <button
                  type="button"
                  className="medicine-cancel-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="medicine-save-button"
                >
                  {editingId !== null
                    ? 'Save Changes'
                    : 'Save Medicine'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* VIEW DETAILS MODAL */}

      {selectedMedicine && (

        <div
          className="medicine-modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setSelectedMedicine(null)
            }
          }}
        >

          <div className="medicine-modal medicine-view-modal">

            <div className="medicine-modal-heading">

              <div>
                <span>MEDICATION INFORMATION</span>
                <h3>Medicine Details</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMedicine(null)}
                aria-label="Close details"
              >
                <X />
              </button>

            </div>

            <div className="medicine-detail-header">

              <div className="medicine-avatar large">
                <Pill size={23} />
              </div>

              <div>
                <h3>{selectedMedicine.medicine}</h3>
                <span>{selectedMedicine.dosage}</span>
              </div>

            </div>

            <div className="medicine-detail-grid">

              <Detail
                icon={<UserRound />}
                label="Resident"
                value={selectedMedicine.resident}
              />

              <Detail
                icon={<ClipboardList />}
                label="Resident ID"
                value={selectedMedicine.residentId}
              />

              <Detail
                icon={<Activity />}
                label="Frequency"
                value={selectedMedicine.frequency}
              />

              <Detail
                icon={<Clock />}
                label="Schedule"
                value={`${selectedMedicine.doseTime} · ${selectedMedicine.scheduleTime}`}
              />

              <Detail
                icon={<CalendarDays />}
                label="Start Date"
                value={selectedMedicine.startDate}
              />

              <Detail
                icon={<CalendarDays />}
                label="End Date"
                value={
                  selectedMedicine.endDate || 'Not specified'
                }
              />

            </div>

            <div className="medicine-detail-section">

              <strong>Instructions</strong>

              <p>
                {selectedMedicine.instructions ||
                  'No instructions available.'}
              </p>

            </div>

            <div className="medicine-detail-section">

              <strong>Current Status</strong>

              <p>
                <span className={statusClass(selectedMedicine.status)}>
                  {selectedMedicine.status}
                </span>
              </p>

            </div>

            {selectedMedicine.status === 'Pending' && (

              <button
                type="button"
                className="medicine-save-button medicine-close-button"
                onClick={() =>
                  updateStatus(selectedMedicine.id, 'Given')
                }
              >
                <CheckCircle2 size={17} />
                Mark as Given
              </button>

            )}

            {selectedMedicine.status === 'Given' && (

              <button
                type="button"
                className="medicine-missed-button medicine-close-button"
                onClick={() =>
                  updateStatus(selectedMedicine.id, 'Missed')
                }
              >
                Mark as Missed
              </button>

            )}

            <button
              type="button"
              className="medicine-cancel-button medicine-close-button"
              onClick={() => setSelectedMedicine(null)}
            >
              Close Details
            </button>

          </div>

        </div>

      )}

    </div>
  )
}


// DETAILS COMPONENT

function Detail({
  icon,
  label,
  value
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="medicine-detail-item">

      <div className="medicine-detail-icon">
        {icon}
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

    </div>
  )
}
