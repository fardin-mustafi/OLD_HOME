
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Clock,
  Pencil,
  Trash2,
  Eye,
  X,
  Download,
  Filter,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  BriefcaseBusiness,
  Building2,
  CheckCircle2
} from 'lucide-react'

import './StaffManagement.css'

type StaffRole =
  | 'Care Staff / Nurse'
  | 'Kitchen Staff'
  | 'Reception'

type StaffStatus =
  | 'Active'
  | 'Inactive'
  | 'On Leave'

type Staff = {
  id: number
  employeeId: string
  name: string
  email: string
  phone: string
  role: StaffRole
  department: string
  designation: string
  joiningDate: string
  status: StaffStatus
}

const STORAGE_KEY = 'oldhome_staff'

const initialStaff: Staff[] = [
  {
    id: 1,
    employeeId: 'STF-001',
    name: 'Nusrat Jahan',
    email: 'nusrat@oldhome.com',
    phone: '01712345678',
    role: 'Care Staff / Nurse',
    department: 'Healthcare',
    designation: 'Senior Nurse',
    joiningDate: '2025-01-15',
    status: 'Active'
  },
  {
    id: 2,
    employeeId: 'STF-002',
    name: 'Rahim Uddin',
    email: 'rahim@oldhome.com',
    phone: '01812345678',
    role: 'Kitchen Staff',
    department: 'Kitchen',
    designation: 'Kitchen Supervisor',
    joiningDate: '2025-02-10',
    status: 'Active'
  },
  {
    id: 3,
    employeeId: 'STF-003',
    name: 'Farzana Akter',
    email: 'farzana@oldhome.com',
    phone: '01912345678',
    role: 'Reception',
    department: 'Administration',
    designation: 'Reception Officer',
    joiningDate: '2025-03-05',
    status: 'Active'
  },
  {
    id: 4,
    employeeId: 'STF-004',
    name: 'Mahmud Hasan',
    email: 'mahmud@oldhome.com',
    phone: '01612345678',
    role: 'Care Staff / Nurse',
    department: 'Healthcare',
    designation: 'Care Assistant',
    joiningDate: '2025-04-20',
    status: 'On Leave'
  },
  {
    id: 5,
    employeeId: 'STF-005',
    name: 'Sadia Islam',
    email: 'sadia@oldhome.com',
    phone: '01512345678',
    role: 'Kitchen Staff',
    department: 'Kitchen',
    designation: 'Cook',
    joiningDate: '2025-05-12',
    status: 'Inactive'
  }
]

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  role: 'Care Staff / Nurse' as StaffRole,
  department: 'Healthcare',
  designation: '',
  joiningDate: new Date().toISOString().slice(0, 10),
  status: 'Active' as StaffStatus
}

export default function StaffManagement() {
  const [staff, setStaff] = useState<Staff[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved
        ? JSON.parse(saved) as Staff[]
        : initialStaff
    } catch {
      return initialStaff
    }
  })

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Staff | null>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(staff))
  }, [staff])

  const activeCount = staff.filter(
    item => item.status === 'Active'
  ).length

  const inactiveCount = staff.filter(
    item => item.status === 'Inactive'
  ).length

  const leaveCount = staff.filter(
    item => item.status === 'On Leave'
  ).length

  const filteredStaff = useMemo(() => {
    return staff.filter(item => {
      const searchText = [
        item.name,
        item.employeeId,
        item.email,
        item.phone,
        item.designation
      ].join(' ').toLowerCase()

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      )

      const matchesRole =
        roleFilter === 'All' || item.role === roleFilter

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [staff, search, roleFilter, statusFilter])

  function openAddForm() {
    setEditingId(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  function openEditForm(item: Staff) {
    setEditingId(item.id)

    setForm({
      name: item.name,
      email: item.email,
      phone: item.phone,
      role: item.role,
      department: item.department,
      designation: item.designation,
      joiningDate: item.joiningDate,
      status: item.status
    })

    setShowForm(true)
    setViewing(null)
  }

  function saveStaff(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const phone = form.phone.trim()

    if (!name || !email || !phone || !form.designation.trim()) {
      window.alert('Please complete all required fields.')
      return
    }

    const duplicateEmail = staff.some(item =>
      item.email.toLowerCase() === email &&
      item.id !== editingId
    )

    if (duplicateEmail) {
      window.alert('This email address is already registered.')
      return
    }

    const duplicatePhone = staff.some(item =>
      item.phone === phone &&
      item.id !== editingId
    )

    if (duplicatePhone) {
      window.alert('This phone number is already registered.')
      return
    }

    const existing = staff.find(item => item.id === editingId)

    const nextNumber = staff.reduce((max, item) => {
      const number = Number(item.employeeId.replace('STF-', ''))
      return Number.isNaN(number) ? max : Math.max(max, number)
    }, 0) + 1

    const staffData: Staff = {
      id: editingId ?? Date.now(),
      employeeId: existing?.employeeId ??
        `STF-${String(nextNumber).padStart(3, '0')}`,
      name,
      email,
      phone,
      role: form.role,
      department: form.department,
      designation: form.designation.trim(),
      joiningDate: form.joiningDate,
      status: form.status
    }

    if (editingId !== null) {
      setStaff(prev =>
        prev.map(item =>
          item.id === editingId ? staffData : item
        )
      )
      showSuccess('Staff information updated successfully.')
    } else {
      setStaff(prev => [staffData, ...prev])
      showSuccess('New staff member added successfully.')
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  function showSuccess(message: string) {
    setSuccessMessage(message)
    window.setTimeout(() => setSuccessMessage(''), 3000)
  }

  function deleteStaff(id: number) {
    const item = staff.find(person => person.id === id)

    if (!item) return

    const confirmed = window.confirm(
      `Are you sure you want to delete ${item.name}?`
    )

    if (!confirmed) return

    setStaff(prev => prev.filter(person => person.id !== id))
    setViewing(null)
    showSuccess('Staff member deleted successfully.')
  }

  function exportCSV() {
    const headers = [
      'Employee ID',
      'Name',
      'Email',
      'Phone',
      'Role',
      'Department',
      'Designation',
      'Joining Date',
      'Status'
    ]

    const rows = filteredStaff.map(item => [
      item.employeeId,
      item.name,
      item.email,
      item.phone,
      item.role,
      item.department,
      item.designation,
      item.joiningDate,
      item.status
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
    link.download = 'old-home-staff-list.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  function updateDepartment(role: StaffRole) {
    const departmentMap: Record<StaffRole, string> = {
      'Care Staff / Nurse': 'Healthcare',
      'Kitchen Staff': 'Kitchen',
      Reception: 'Administration'
    }

    setForm(prev => ({
      ...prev,
      role,
      department: departmentMap[role]
    }))
  }

  function formatDate(date: string) {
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

  return (
    <div className="staff-page">

      <div className="staff-heading">
        <div>
          <span className="staff-kicker">
            HUMAN RESOURCE MANAGEMENT
          </span>
          <h2>Staff Management</h2>
          <p>
            Manage employee profiles, departments, roles and account status.
          </p>
        </div>

        <button
          className="staff-primary-button"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add New Staff
        </button>
      </div>

      {successMessage && (
        <div className="staff-success-message">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      <section className="staff-stats-grid">

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Total Staff</span>
            <Users />
          </div>
          <strong>{staff.length}</strong>
          <small>Registered employees</small>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Active Staff</span>
            <UserCheck />
          </div>
          <strong>{activeCount}</strong>
          <small>Currently active</small>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>On Leave</span>
            <Clock />
          </div>
          <strong>{leaveCount}</strong>
          <small>Temporarily unavailable</small>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Inactive Staff</span>
            <UserX />
          </div>
          <strong>{inactiveCount}</strong>
          <small>Inactive accounts</small>
        </div>

      </section>

      <section className="staff-table-panel">

        <div className="staff-toolbar">
          <div>
            <h3>All Staff Members</h3>
            <p>
              Showing {filteredStaff.length} of {staff.length} employees
            </p>
          </div>

          <div className="staff-toolbar-actions">

            <label className="staff-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search name, ID, email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="staff-filter">
              <Filter size={16} />
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="Care Staff / Nurse">
                  Care Staff / Nurse
                </option>
                <option value="Kitchen Staff">Kitchen Staff</option>
                <option value="Reception">Reception</option>
              </select>
            </label>

            <label className="staff-filter">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </label>

            <button
              className="staff-export-button"
              onClick={exportCSV}
            >
              <Download size={16} />
              Export
            </button>

          </div>
        </div>

        <div className="staff-table-wrap">
          <table className="staff-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>EMPLOYEE ID</th>
                <th>ROLE / DESIGNATION</th>
                <th>PHONE</th>
                <th>JOINING DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredStaff.map(item => (
                <tr key={item.id}>

                  <td>
                    <div className="staff-employee-cell">
                      <div className="staff-avatar">
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{item.name}</strong>
                        <span>{item.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong className="staff-id">
                      {item.employeeId}
                    </strong>
                  </td>

                  <td>
                    <div className="staff-role-cell">
                      <strong>{item.role}</strong>
                      <span>{item.designation}</span>
                    </div>
                  </td>

                  <td>{item.phone}</td>

                  <td>{formatDate(item.joiningDate)}</td>

                  <td>
                    <span
                      className={`staff-status ${item.status
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="staff-row-actions">

                      <button
                        type="button"
                        title="View staff"
                        onClick={() => setViewing(item)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        title="Edit staff"
                        onClick={() => openEditForm(item)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete staff"
                        className="staff-delete"
                        onClick={() => deleteStaff(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {filteredStaff.length === 0 && (
            <div className="staff-empty">
              <Users size={36} />
              <strong>No staff members found</strong>
              <span>Try changing your search or filters.</span>
            </div>
          )}

        </div>
      </section>

      {showForm && (
        <div
          className="staff-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="staff-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="staff-modal-heading">
              <div>
                <span className="staff-kicker">
                  EMPLOYEE INFORMATION
                </span>
                <h3>
                  {editingId !== null
                    ? 'Edit Staff Member'
                    : 'Add New Staff Member'}
                </h3>
                <p>
                  Enter the employee details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveStaff}>

              <div className="staff-form-grid">

                <label>
                  Full Name *
                  <input
                    required
                    value={form.name}
                    onChange={e =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter full name"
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
                    placeholder="employee@example.com"
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={e =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="Enter phone number"
                  />
                </label>

                <label>
                  Role *
                  <select
                    value={form.role}
                    onChange={e =>
                      updateDepartment(e.target.value as StaffRole)
                    }
                  >
                    <option value="Care Staff / Nurse">
                      Care Staff / Nurse
                    </option>
                    <option value="Kitchen Staff">
                      Kitchen Staff
                    </option>
                    <option value="Reception">
                      Reception
                    </option>
                  </select>
                </label>

                <label>
                  Department *
                  <select
                    value={form.department}
                    onChange={e =>
                      setForm({ ...form, department: e.target.value })
                    }
                  >
                    <option>Healthcare</option>
                    <option>Kitchen</option>
                    <option>Administration</option>
                  </select>
                </label>

                <label>
                  Designation *
                  <input
                    required
                    value={form.designation}
                    onChange={e =>
                      setForm({
                        ...form,
                        designation: e.target.value
                      })
                    }
                    placeholder="e.g. Senior Nurse"
                  />
                </label>

                <label>
                  Joining Date *
                  <input
                    required
                    type="date"
                    value={form.joiningDate}
                    onChange={e =>
                      setForm({
                        ...form,
                        joiningDate: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Account Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as StaffStatus
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </label>

              </div>

              <div className="staff-form-note">
                <CheckCircle2 size={17} />
                A staff login account and temporary password will be
                configured in the authentication phase.
              </div>

              <div className="staff-modal-actions">

                <button
                  type="button"
                  className="staff-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="staff-save-button"
                >
                  <Plus size={17} />
                  {editingId !== null
                    ? 'Save Changes'
                    : 'Add Staff Member'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {viewing && (
        <div
          className="staff-modal-backdrop"
          onClick={() => setViewing(null)}
        >
          <div
            className="staff-modal staff-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="staff-modal-heading">
              <div>
                <span className="staff-kicker">STAFF PROFILE</span>
                <h3>Employee Details</h3>
              </div>

              <button
                type="button"
                onClick={() => setViewing(null)}
              >
                <X />
              </button>
            </div>

            <div className="staff-profile-header">
              <div className="staff-profile-avatar">
                {viewing.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2>{viewing.name}</h2>
                <span>{viewing.employeeId}</span>
              </div>
              <span
                className={`staff-status ${viewing.status
                  .toLowerCase()
                  .replace(' ', '-')}`}
              >
                {viewing.status}
              </span>
            </div>

            <div className="staff-detail-grid">

              <Detail
                icon={<Mail />}
                label="Email Address"
                value={viewing.email}
              />

              <Detail
                icon={<Phone />}
                label="Phone Number"
                value={viewing.phone}
              />

              <Detail
                icon={<BriefcaseBusiness />}
                label="Role"
                value={viewing.role}
              />

              <Detail
                icon={<Building2 />}
                label="Department"
                value={viewing.department}
              />

              <Detail
                icon={<UserRound />}
                label="Designation"
                value={viewing.designation}
              />

              <Detail
                icon={<CalendarDays />}
                label="Joining Date"
                value={formatDate(viewing.joiningDate)}
              />

            </div>

            <div className="staff-modal-actions">
              <button
                className="staff-cancel-button"
                onClick={() => setViewing(null)}
              >
                Close
              </button>

              <button
                className="staff-save-button"
                onClick={() => openEditForm(viewing)}
              >
                <Pencil size={16} />
                Edit Staff
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

type DetailProps = {
  icon: React.ReactNode
  label: string
  value: string
}

function Detail({ icon, label, value }: DetailProps) {
  return (
    <div className="staff-detail-item">
      <div className="staff-detail-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}
