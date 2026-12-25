
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Users,
  BedDouble,
  UserRound,
  Pencil,
  Trash2,
  Eye,
  X,
  Filter,
  Download
} from 'lucide-react'

type Resident = {
  id: number
  name: string
  age: string
  gender: string
  room: string
  email: string
  phone: string
  admissionDate: string
  status: string
  bloodGroup: string
  condition: string
  address: string
}

const initialResidents: Resident[] = [
  {
    id: 1,
    name: 'Abdul Karim',
    age: '74',
    gender: 'Male',
    room: 'A-101',
    email: 'abdul.karim@oldhome.com',
    phone: '01712345678',
    admissionDate: '2026-01-12',
    status: 'Active',
    bloodGroup: 'B+',
    condition: 'Stable',
    address: 'Dhaka, Bangladesh'
  },
  {
    id: 2,
    name: 'Fatema Begum',
    age: '68',
    gender: 'Female',
    room: 'A-102',
    email: 'fatema.begum@oldhome.com',
    phone: '01812345678',
    admissionDate: '2026-02-05',
    status: 'Active',
    bloodGroup: 'A+',
    condition: 'Stable',
    address: 'Chittagong, Bangladesh'
  },
  {
    id: 3,
    name: 'Mohammad Ali',
    age: '81',
    gender: 'Male',
    room: 'B-204',
    email: 'mohammad.ali@oldhome.com',
    phone: '01912345678',
    admissionDate: '2026-03-10',
    status: 'Active',
    bloodGroup: 'O+',
    condition: 'Monitoring',
    address: 'Sylhet, Bangladesh'
  },
  {
    id: 4,
    name: 'Ayesha Khatun',
    age: '72',
    gender: 'Female',
    room: 'C-301',
    email: 'ayesha.khatun@oldhome.com',
    phone: '01612345678',
    admissionDate: '2026-04-18',
    status: 'Active',
    bloodGroup: 'AB+',
    condition: 'Stable',
    address: 'Rajshahi, Bangladesh'
  },
  {
    id: 5,
    name: 'Abdur Rahman',
    age: '77',
    gender: 'Male',
    room: 'B-205',
    email: 'abdur.rahman@oldhome.com',
    phone: '01512345678',
    admissionDate: '2026-05-21',
    status: 'Discharged',
    bloodGroup: 'B-',
    condition: 'Stable',
    address: 'Khulna, Bangladesh'
  }
]

const emptyForm = {
  name: '',
  age: '',
  gender: 'Male',
  room: '',
  email: '',
  phone: '',
  admissionDate: '',
  status: 'Active',
  bloodGroup: '',
  condition: 'Stable',
  address: ''
}

export default function Residents() {
  const [residents, setResidents] = useState<Resident[]>(() => {
    try {
      const saved = localStorage.getItem('oldhome_residents')
      return saved
        ? (JSON.parse(saved) as Resident[]).map(resident => ({
            ...resident,
            email: typeof resident.email === 'string' ? resident.email : ''
          }))
        : initialResidents
    } catch {
      return initialResidents
    }
  })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Resident | null>(null)
  const [form, setForm] = useState({ ...emptyForm })

  useEffect(() => {
    localStorage.setItem(
      'oldhome_residents',
      JSON.stringify(residents)
    )
  }, [residents])

  const filtered = useMemo(() => {
    return residents.filter(r => {
      const matchesSearch =
        `${r.name} ${r.room} ${r.email} ${r.phone} ${r.id}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || r.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [residents, search, statusFilter])

  const activeCount = residents.filter(
    r => r.status === 'Active'
  ).length

  const dischargedCount = residents.filter(
    r => r.status === 'Discharged'
  ).length

  function openAdd() {
    setEditing(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  function openEdit(resident: Resident) {
    setEditing(resident.id)

    setForm({
      name: resident.name,
      age: resident.age,
      gender: resident.gender,
      room: resident.room,
      email: resident.email,
      phone: resident.phone,
      admissionDate: resident.admissionDate,
      status: resident.status,
      bloodGroup: resident.bloodGroup,
      condition: resident.condition,
      address: resident.address
    })

    setShowForm(true)
  }

  function saveResident(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = form.email.trim().toLowerCase()
    const emailTaken = residents.some(resident =>
      resident.email.toLowerCase() === email && resident.id !== editing
    )
    if (emailTaken) {
      window.alert('This email address is already registered.')
      return
    }

    const residentData = { ...form, email }

    if (editing !== null) {
      setResidents(prev =>
        prev.map(r =>
          r.id === editing
            ? { ...residentData, id: editing }
            : r
        )
      )
    } else {
      setResidents(prev => [
        { ...residentData, id: Date.now() },
        ...prev
      ])
    }

    setShowForm(false)
    setEditing(null)
    setForm({ ...emptyForm })
  }

  function deleteResident(id: number) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this resident?'
    )

    if (confirmed) {
      setResidents(prev =>
        prev.filter(r => r.id !== id)
      )
    }
  }

  function exportCSV() {
    const headers = [
      'ID',
      'Name',
      'Age',
      'Gender',
      'Room',
      'Email',
      'Phone',
      'Admission Date',
      'Status',
      'Blood Group',
      'Condition'
    ]

    const rows = filtered.map(r => [
      r.id,
      r.name,
      r.age,
      r.gender,
      r.room,
      r.email,
      r.phone,
      r.admissionDate,
      r.status,
      r.bloodGroup,
      r.condition
    ])

    const csv = [headers, ...rows]
      .map(row =>
        row
          .map(value =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\n')

    const blob = new Blob(
      [csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'old-home-residents.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="residents-page">

      {/* PAGE HEADING */}
      <div className="residents-heading">
        <div>
          <span className="residents-kicker">
            RESIDENT CARE MANAGEMENT
          </span>

          <h2>Residents Management</h2>

          <p>
            Manage resident profiles, room allocation
            and admission information.
          </p>
        </div>

        <button
          className="resident-add-button"
          onClick={openAdd}
        >
          <Plus size={17} />
          Add New Resident
        </button>
      </div>

      {/* STATISTICS */}
      <div className="resident-stats">

        <div className="resident-stat-card">
          <span className="resident-stat-icon">
            <Users />
          </span>

          <span>Total Residents</span>
          <strong>{residents.length}</strong>
        </div>

        <div className="resident-stat-card">
          <span className="resident-stat-icon">
            <UserRound />
          </span>

          <span>Active Residents</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="resident-stat-card">
          <span className="resident-stat-icon">
            <BedDouble />
          </span>

          <span>Discharged</span>
          <strong>{dischargedCount}</strong>
        </div>

      </div>

      {/* RESIDENT TABLE */}
      <div className="resident-management-panel">

        <div className="resident-toolbar">

          <div>
            <h3>All Residents</h3>
            <p>
              {filtered.length} resident records found
            </p>
          </div>

          <div className="resident-tools">

            <label className="resident-search">
              <Search size={17} />

              <input
                placeholder="Search name, room or phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="resident-filter">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Discharged">Discharged</option>
              </select>
            </label>

            <button
              className="resident-export"
              onClick={exportCSV}
            >
              <Download size={16} />
              Export
            </button>

          </div>
        </div>

        <div className="resident-list-wrap">

          <table className="resident-list">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>ROOM</th>
                <th>EMAIL</th>
                <th>AGE / GENDER</th>
                <th>PHONE</th>
                <th>ADMISSION DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>

                  <td>
                    <div className="resident-person">

                      <div className="resident-person-avatar">
                        {r.name.charAt(0)}
                      </div>

                      <div>
                        <strong>{r.name}</strong>
                        <span>
                          RES-{String(r.id).slice(-5)}
                        </span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <span className="room-tag">
                      {r.room || 'Not assigned'}
                    </span>
                  </td>

                  <td>{r.email || '—'}</td>
                  <td>{r.age} yrs / {r.gender}</td>
                  <td>{r.phone || '—'}</td>
                  <td>{r.admissionDate || '—'}</td>

                  <td>
                    <span
                      className={`resident-status ${r.status.toLowerCase()}`}
                    >
                      {r.status}
                    </span>
                  </td>

                  <td>
                    <div className="resident-actions">

                      <button
                        title="View details"
                        onClick={() => setViewing(r)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit resident"
                        onClick={() => openEdit(r)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete resident"
                        className="delete-action"
                        onClick={() => deleteResident(r.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {filtered.length === 0 && (
            <div className="resident-empty">
              <Users size={35} />
              <strong>No residents found</strong>
              <span>
                Try another search or add a new resident.
              </span>
            </div>
          )}

        </div>
      </div>

      {/* ADD AND EDIT MODAL */}
      {showForm && (
        <div
          className="resident-modal-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="resident-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="resident-modal-heading">

              <div>
                <span className="residents-kicker">
                  RESIDENT INFORMATION
                </span>

                <h3>
                  {editing !== null
                    ? 'Edit Resident'
                    : 'Add New Resident'}
                </h3>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>

            </div>

            <form onSubmit={saveResident}>

              <div className="resident-form-grid">

                <label>
                  Full Name *
                  <input
                    required
                    value={form.name}
                    onChange={e =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter resident name"
                  />
                </label>

                <label>
                  Age *
                  <input
                    required
                    type="number"
                    min="1"
                    max="120"
                    value={form.age}
                    onChange={e =>
                      setForm({ ...form, age: e.target.value })
                    }
                    placeholder="Age"
                  />
                </label>

                <label>
                  Gender
                  <select
                    value={form.gender}
                    onChange={e =>
                      setForm({ ...form, gender: e.target.value })
                    }
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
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
                  Email Address *
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={e =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="resident@example.com"
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    value={form.phone}
                    onChange={e =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="Phone number"
                  />
                </label>

                <label>
                  Admission Date
                  <input
                    type="date"
                    value={form.admissionDate}
                    onChange={e =>
                      setForm({
                        ...form,
                        admissionDate: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Blood Group
                  <select
                    value={form.bloodGroup}
                    onChange={e =>
                      setForm({
                        ...form,
                        bloodGroup: e.target.value
                      })
                    }
                  >
                    <option value="">Select blood group</option>
                    {[
                      'A+', 'A-', 'B+', 'B-',
                      'O+', 'O-', 'AB+', 'AB-'
                    ].map(g => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Health Condition
                  <select
                    value={form.condition}
                    onChange={e =>
                      setForm({
                        ...form,
                        condition: e.target.value
                      })
                    }
                  >
                    <option>Stable</option>
                    <option>Monitoring</option>
                    <option>Critical</option>
                  </select>
                </label>

                <label>
                  Admission Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value
                      })
                    }
                  >
                    <option>Active</option>
                    <option>Discharged</option>
                  </select>
                </label>

                <label className="resident-full-field">
                  Address
                  <input
                    value={form.address}
                    onChange={e =>
                      setForm({
                        ...form,
                        address: e.target.value
                      })
                    }
                    placeholder="Resident address"
                  />
                </label>

              </div>

              <div className="resident-account-note">
                A resident login account and temporary password will be configured when backend authentication is connected.
              </div>

              <div className="resident-modal-actions">

                <button
                  type="button"
                  className="resident-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="resident-save"
                >
                  <Plus size={16} />
                  {editing !== null
                    ? 'Save Changes'
                    : 'Add Resident'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* RESIDENT PROFILE */}
      {viewing && (
        <div
          className="resident-modal-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="resident-modal resident-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="resident-modal-heading">

              <div>
                <span className="residents-kicker">
                  RESIDENT PROFILE
                </span>

                <h3>Resident Details</h3>
              </div>

              <button onClick={() => setViewing(null)}>
                <X />
              </button>

            </div>

            <div className="resident-profile-header">

              <div className="resident-profile-avatar">
                {viewing.name.charAt(0)}
              </div>

              <div>
                <h2>{viewing.name}</h2>
                <span>
                  RES-{String(viewing.id).slice(-5)}
                </span>
              </div>

            </div>

            <div className="resident-detail-grid">

              <Detail label="Age" value={`${viewing.age} years`} />
              <Detail label="Gender" value={viewing.gender} />
              <Detail label="Room" value={viewing.room || 'Not assigned'} />
              <Detail label="Email" value={viewing.email || 'Not provided'} />
              <Detail label="Phone" value={viewing.phone || 'Not provided'} />
              <Detail label="Admission Date" value={viewing.admissionDate || 'Not provided'} />
              <Detail label="Blood Group" value={viewing.bloodGroup || 'Not provided'} />
              <Detail label="Health Condition" value={viewing.condition} />
              <Detail label="Status" value={viewing.status} />
              <Detail label="Address" value={viewing.address || 'Not provided'} />

            </div>

            <button
              className="resident-save detail-close"
              onClick={() => setViewing(null)}
            >
              Close Profile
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
    <div className="resident-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
