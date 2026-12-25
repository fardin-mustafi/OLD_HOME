
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  Users,
  UserPlus,
  CalendarDays,
  Clock,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  Download,
  Filter,
  Mail,
  Phone,
  UserRound,
  ClipboardCheck,
  ShieldCheck,
  LogIn,
  LogOut,
  Clock3
} from 'lucide-react'

import './VisitorManagement.css'

import {
  readVisitorRecords,
  saveVisitorRecords,
  type Visitor,
  type VisitStatus
} from './visitorData'

type FamilyStatus = 'Pending' | 'Approved' | 'Rejected'

type FamilyRequest = {
  id: number
  requestId: string
  name: string
  email: string
  phone: string
  resident: string
  relationship: string
  requestDate: string
  status: FamilyStatus
}

const FAMILY_KEY = 'oldhome_family_requests'

const residents = [
  'Abdul Karim',
  'Fatema Begum',
  'Mohammad Ali',
  'Ayesha Khatun'
]

const relationships = [
  'Son',
  'Daughter',
  'Spouse',
  'Brother',
  'Sister',
  'Grandchild',
  'Niece',
  'Nephew',
  'Other'
]

const initialFamilyRequests: FamilyRequest[] = [
  {
    id: 1,
    requestId: 'FAM-001',
    name: 'Rahim Ahmed',
    email: 'rahim.family@example.com',
    phone: '01711112222',
    resident: 'Abdul Karim',
    relationship: 'Son',
    requestDate: '2026-12-20',
    status: 'Pending'
  },
  {
    id: 2,
    requestId: 'FAM-002',
    name: 'Salma Begum',
    email: 'salma.family@example.com',
    phone: '01822223333',
    resident: 'Fatema Begum',
    relationship: 'Daughter',
    requestDate: '2026-12-21',
    status: 'Pending'
  },
  {
    id: 3,
    requestId: 'FAM-003',
    name: 'Imran Karim',
    email: 'imran@example.com',
    phone: '01933334444',
    resident: 'Mohammad Ali',
    relationship: 'Son',
    requestDate: '2026-12-18',
    status: 'Approved'
  }
]

const emptyVisitor = {
  name: '',
  email: '',
  phone: '',
  resident: '',
  relationship: 'Son',
  visitDate: new Date().toISOString().slice(0, 10),
  visitTime: '10:00',
  purpose: 'Family visit',
  status: 'Pending' as VisitStatus
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

export default function VisitorManagement() {
  const [tab, setTab] = useState<'visitors' | 'family'>('visitors')

  const [visitors, setVisitors] = useState<Visitor[]>(
    readVisitorRecords
  )

  const [familyRequests, setFamilyRequests] = useState<FamilyRequest[]>(
    () => readStorage(FAMILY_KEY, initialFamilyRequests)
  )

  const [search, setSearch] = useState('')
  const [visitorStatus, setVisitorStatus] = useState('All')
  const [familyStatus, setFamilyStatus] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Visitor | null>(null)
  const [viewingFamily, setViewingFamily] =
    useState<FamilyRequest | null>(null)

  const [form, setForm] = useState({ ...emptyVisitor })
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    saveVisitorRecords(visitors)
  }, [visitors])

  useEffect(() => {
    localStorage.setItem(FAMILY_KEY, JSON.stringify(familyRequests))
  }, [familyRequests])

  const pendingVisits = visitors.filter(
    item => item.status === 'Pending'
  ).length

  const approvedVisits = visitors.filter(
    item => item.status === 'Approved'
  ).length

  const pendingFamilies = familyRequests.filter(
    item => item.status === 'Pending'
  ).length

  const filteredVisitors = useMemo(() => {
    return visitors.filter(item => {
      const text = [
        item.name,
        item.visitorId,
        item.email,
        item.phone,
        item.resident
      ].join(' ').toLowerCase()

      return (
        text.includes(search.toLowerCase()) &&
        (visitorStatus === 'All' || item.status === visitorStatus)
      )
    })
  }, [visitors, search, visitorStatus])

  const filteredFamilies = useMemo(() => {
    return familyRequests.filter(item => {
      const text = [
        item.name,
        item.requestId,
        item.email,
        item.phone,
        item.resident
      ].join(' ').toLowerCase()

      return (
        text.includes(search.toLowerCase()) &&
        (familyStatus === 'All' || item.status === familyStatus)
      )
    })
  }, [familyRequests, search, familyStatus])

  function notify(message: string) {
    setSuccessMessage(message)
    window.setTimeout(() => setSuccessMessage(''), 3000)
  }

  function formatDate(value: string) {
    if (!value) return '—'

    return new Date(`${value}T00:00:00`).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' }
    )
  }

  function openAddForm() {
    setEditingId(null)
    setForm({ ...emptyVisitor })
    setShowForm(true)
  }

  function openEditForm(item: Visitor) {
    setEditingId(item.id)

    setForm({
      name: item.name,
      email: item.email,
      phone: item.phone,
      resident: item.resident,
      relationship: item.relationship,
      visitDate: item.visitDate,
      visitTime: item.visitTime,
      purpose: item.purpose,
      status: item.status
    })

    setViewing(null)
    setShowForm(true)
  }

  function openRescheduleForm(item: Visitor) {
    openEditForm(item)
    setForm(previous => ({ ...previous, status: 'Rescheduled' }))
  }

  function saveVisitor(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const phone = form.phone.trim()

    if (!name || !email || !phone || !form.resident) {
      window.alert('Please complete all required visitor information.')
      return
    }

    const duplicate = visitors.some(item =>
      item.email.toLowerCase() === email &&
      item.visitDate === form.visitDate &&
      item.id !== editingId
    )

    if (duplicate) {
      window.alert('A booking with this email and date already exists.')
      return
    }

    const existing = visitors.find(item => item.id === editingId)

    const nextNumber = visitors.reduce((max, item) => {
      const number = Number(item.visitorId.replace('VIS-', ''))
      return Number.isNaN(number) ? max : Math.max(max, number)
    }, 0) + 1

    const visitorData: Visitor = {
      id: editingId ?? Date.now(),
      visitorId: existing?.visitorId ??
        `VIS-${String(nextNumber).padStart(3, '0')}`,
      name,
      email,
      phone,
      resident: form.resident,
      relationship: form.relationship,
      visitDate: form.visitDate,
      visitTime: form.visitTime,
      purpose: form.purpose,
      status: form.status
    }

    if (editingId !== null) {
      setVisitors(prev =>
        prev.map(item => item.id === editingId ? visitorData : item)
      )
      notify('Visitor booking updated successfully.')
    } else {
      setVisitors(prev => [visitorData, ...prev])
      notify('New visitor booking added successfully.')
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyVisitor })
  }

  function updateVisitStatus(id: number, status: VisitStatus) {
    setVisitors(prev =>
      prev.map(item => item.id === id ? { ...item, status } : item)
    )
    setViewing(null)
    notify(`Visit status changed to ${status}.`)
  }

  function deleteVisitor(id: number) {
    const item = visitors.find(visitor => visitor.id === id)
    if (!item) return

    if (!window.confirm(`Delete visitor booking for ${item.name}?`)) {
      return
    }

    setVisitors(prev => prev.filter(visitor => visitor.id !== id))
    setViewing(null)
    notify('Visitor booking deleted.')
  }

  function updateFamilyStatus(id: number, status: FamilyStatus) {
    setFamilyRequests(prev =>
      prev.map(item => item.id === id ? { ...item, status } : item)
    )

    setViewingFamily(null)

    if (status === 'Approved') {
      notify('Family request approved in demo mode. Backend account activation is not connected yet.')
    } else {
      notify(`Family request ${status.toLowerCase()}.`)
    }
  }

  function deleteFamilyRequest(id: number) {
    const item = familyRequests.find(request => request.id === id)
    if (!item) return

    if (!window.confirm(`Delete request from ${item.name}?`)) return

    setFamilyRequests(prev =>
      prev.filter(request => request.id !== id)
    )

    setViewingFamily(null)
    notify('Family request deleted.')
  }

  function exportCSV() {
    const headers = tab === 'visitors'
      ? [
          'Visitor ID', 'Name', 'Email', 'Phone',
          'Resident', 'Relationship', 'Visit Date',
          'Visit Time', 'Purpose', 'Status'
        ]
      : [
          'Request ID', 'Name', 'Email', 'Phone',
          'Resident', 'Relationship', 'Request Date', 'Status'
        ]

    const rows = tab === 'visitors'
      ? filteredVisitors.map(item => [
          item.visitorId,
          item.name,
          item.email,
          item.phone,
          item.resident,
          item.relationship,
          item.visitDate,
          item.visitTime,
          item.purpose,
          item.status
        ])
      : filteredFamilies.map(item => [
          item.requestId,
          item.name,
          item.email,
          item.phone,
          item.resident,
          item.relationship,
          item.requestDate,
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
    link.download = tab === 'visitors'
      ? 'old-home-visitors.csv'
      : 'old-home-family-requests.csv'

    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="visitor-page">

      <div className="visitor-heading">
        <div>
          <span className="visitor-kicker">
            VISITOR & FAMILY SERVICES
          </span>
          <h2>Visitor Management</h2>
          <p>
            Manage visitor bookings, family requests and resident visits.
          </p>
        </div>

        {tab === 'visitors' && (
          <button
            className="visitor-primary-button"
            onClick={openAddForm}
          >
            <Plus size={17} />
            Add New Visitor
          </button>
        )}
      </div>

      {successMessage && (
        <div className="visitor-success">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      <section className="visitor-stats-grid">
        <SummaryCard
          icon={<Users />}
          label="Total Visitors"
          value={visitors.length}
          detail="Registered visit records"
        />

        <SummaryCard
          icon={<Clock />}
          label="Pending Visits"
          value={pendingVisits}
          detail="Awaiting review"
        />

        <SummaryCard
          icon={<ShieldCheck />}
          label="Approved Visits"
          value={approvedVisits}
          detail="Approved bookings"
        />

        <SummaryCard
          icon={<UserPlus />}
          label="Family Requests"
          value={pendingFamilies}
          detail="Awaiting admin approval"
        />
      </section>

      <div className="visitor-tabs">
        <button
          className={tab === 'visitors' ? 'active' : ''}
          onClick={() => {
            setTab('visitors')
            setSearch('')
          }}
        >
          <Users size={17} />
          Visitor Bookings
          <span>{visitors.length}</span>
        </button>

        <button
          className={tab === 'family' ? 'active' : ''}
          onClick={() => {
            setTab('family')
            setSearch('')
          }}
        >
          <UserPlus size={17} />
          Family Registration
          {pendingFamilies > 0 && (
            <span className="visitor-pending-badge">
              {pendingFamilies}
            </span>
          )}
        </button>
      </div>

      <section className="visitor-table-panel">

        <div className="visitor-toolbar">
          <div>
            <h3>
              {tab === 'visitors'
                ? 'All Visitor Bookings'
                : 'Family Registration Requests'}
            </h3>
            <p>
              {tab === 'visitors'
                ? `${filteredVisitors.length} visitor records found`
                : `${filteredFamilies.length} registration requests found`}
            </p>
          </div>

          <div className="visitor-toolbar-actions">
            <label className="visitor-search">
              <Search size={17} />
              <input
                placeholder="Search name, email, resident..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="visitor-filter">
              <Filter size={16} />
              <select
                value={tab === 'visitors' ? visitorStatus : familyStatus}
                onChange={e => {
                  if (tab === 'visitors') {
                    setVisitorStatus(e.target.value)
                  } else {
                    setFamilyStatus(e.target.value)
                  }
                }}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                {tab === 'visitors' ? (
                  <>
                    <option value="Rejected">Rejected</option>
                    <option value="Declined">Declined</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Checked In">Checked In</option>
                    <option value="Completed">Completed</option>
                  </>
                ) : (
                  <option value="Rejected">Rejected</option>
                )}
              </select>
            </label>

            <button
              className="visitor-export-button"
              onClick={exportCSV}
            >
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {tab === 'visitors' ? (
          <div className="visitor-table-wrap">
            <table className="visitor-table">
              <thead>
                <tr>
                  <th>VISITOR</th>
                  <th>RESIDENT</th>
                  <th>RELATIONSHIP</th>
                  <th>VISIT DATE</th>
                  <th>TIME</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredVisitors.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="visitor-person">
                        <div className="visitor-avatar">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.visitorId}</span>
                        </div>
                      </div>
                    </td>

                    <td>{item.resident}</td>
                    <td>{item.relationship}</td>
                    <td>{formatDate(item.visitDate)}</td>
                    <td>{item.visitTime}</td>
                    <td><StatusBadge status={item.status} /></td>

                    <td>
                      <div className="visitor-actions">
                        <button
                          title="View"
                          onClick={() => setViewing(item)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditForm(item)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          className="visitor-delete"
                          onClick={() => deleteVisitor(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredVisitors.length === 0 && (
              <EmptyState text="No visitor bookings found." />
            )}
          </div>
        ) : (
          <div className="visitor-table-wrap">
            <table className="visitor-table family-table">
              <thead>
                <tr>
                  <th>APPLICANT</th>
                  <th>RESIDENT</th>
                  <th>RELATIONSHIP</th>
                  <th>REQUEST DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredFamilies.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="visitor-person">
                        <div className="visitor-avatar family-avatar">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.requestId}</span>
                        </div>
                      </div>
                    </td>

                    <td>{item.resident}</td>
                    <td>{item.relationship}</td>
                    <td>{formatDate(item.requestDate)}</td>
                    <td><StatusBadge status={item.status} /></td>

                    <td>
                      <div className="visitor-actions">
                        <button
                          title="View application"
                          onClick={() => setViewingFamily(item)}
                        >
                          <Eye size={16} />
                        </button>

                        {item.status === 'Pending' && (
                          <>
                            <button
                              title="Approve"
                              className="visitor-approve"
                              onClick={() =>
                                updateFamilyStatus(item.id, 'Approved')
                              }
                            >
                              <CheckCircle2 size={16} />
                            </button>

                            <button
                              title="Reject"
                              className="visitor-delete"
                              onClick={() =>
                                updateFamilyStatus(item.id, 'Rejected')
                              }
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredFamilies.length === 0 && (
              <EmptyState text="No family registration requests found." />
            )}
          </div>
        )}
      </section>

      {/* ADD / EDIT VISITOR */}

      {showForm && (
        <div
          className="visitor-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="visitor-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="visitor-modal-heading">
              <div>
                <span className="visitor-kicker">
                  VISITOR INFORMATION
                </span>
                <h3>
                  {editingId !== null
                    ? 'Edit Visitor Booking'
                    : 'Add New Visitor'}
                </h3>
                <p>Enter the visitor and appointment details.</p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={saveVisitor}>
              <div className="visitor-form-grid">

                <label>
                  Visitor Full Name *
                  <input
                    required
                    value={form.name}
                    onChange={e =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter visitor name"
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
                    placeholder="visitor@example.com"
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
                  Resident *
                  <select
                    required
                    value={form.resident}
                    onChange={e =>
                      setForm({ ...form, resident: e.target.value })
                    }
                  >
                    <option value="">Select resident</option>
                    {residents.map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Relationship
                  <select
                    value={form.relationship}
                    onChange={e =>
                      setForm({ ...form, relationship: e.target.value })
                    }
                  >
                    {relationships.map(value => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Visit Date *
                  <input
                    required
                    type="date"
                    value={form.visitDate}
                    onChange={e =>
                      setForm({ ...form, visitDate: e.target.value })
                    }
                  />
                </label>

                <label>
                  Visit Time *
                  <input
                    required
                    type="time"
                    value={form.visitTime}
                    onChange={e =>
                      setForm({ ...form, visitTime: e.target.value })
                    }
                  />
                </label>

                <label>
                  Visit Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as VisitStatus
                      })
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Declined">Declined</option>
                    <option value="Rescheduled">Rescheduled</option>
                  </select>
                </label>

                <label className="visitor-full-field">
                  Purpose of Visit
                  <textarea
                    rows={3}
                    value={form.purpose}
                    onChange={e =>
                      setForm({ ...form, purpose: e.target.value })
                    }
                    placeholder="Enter purpose of visit..."
                  />
                </label>

              </div>

              <div className="visitor-modal-actions">
                <button
                  type="button"
                  className="visitor-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="visitor-save-button">
                  <Plus size={17} />
                  {editingId !== null ? 'Save Changes' : 'Add Visitor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VISITOR DETAILS */}

      {viewing && (
        <div
          className="visitor-modal-backdrop"
          onClick={() => setViewing(null)}
        >
          <div
            className="visitor-modal visitor-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="visitor-modal-heading">
              <div>
                <span className="visitor-kicker">VISITOR PROFILE</span>
                <h3>Visit Details</h3>
              </div>

              <button onClick={() => setViewing(null)}>
                <X />
              </button>
            </div>

            <div className="visitor-profile-header">
              <div className="visitor-profile-avatar">
                {viewing.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2>{viewing.name}</h2>
                <span>{viewing.visitorId}</span>
              </div>

              <StatusBadge status={viewing.status} />
            </div>

            <div className="visitor-detail-grid">
              <Detail icon={<Mail />} label="Email" value={viewing.email} />
              <Detail icon={<Phone />} label="Phone" value={viewing.phone} />
              <Detail icon={<UserRound />} label="Resident" value={viewing.resident} />
              <Detail icon={<Users />} label="Relationship" value={viewing.relationship} />
              <Detail icon={<CalendarDays />} label="Visit Date" value={formatDate(viewing.visitDate)} />
              <Detail icon={<Clock3 />} label="Visit Time" value={viewing.visitTime} />
            </div>

            <div className="visitor-purpose">
              <strong>Purpose of Visit</strong>
              <p>{viewing.purpose || 'No purpose provided.'}</p>
            </div>

            <div className="visitor-modal-actions visitor-detail-actions">
              <button
                className="visitor-cancel-button"
                onClick={() => openEditForm(viewing)}
              >
                <Pencil size={15} />
                Edit
              </button>

              {viewing.status === 'Pending' && (
                <>
                  <button
                    className="visitor-save-button"
                    onClick={() =>
                      updateVisitStatus(viewing.id, 'Approved')
                    }
                  >
                    <CheckCircle2 size={16} />
                    Approve
                  </button>

                  <button
                    className="visitor-reject-button"
                    onClick={() =>
                      updateVisitStatus(viewing.id, 'Rejected')
                    }
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </>
              )}

              {viewing.status === 'Approved' && (
                <>
                  <button
                    className="visitor-cancel-button"
                    onClick={() => openRescheduleForm(viewing)}
                  >
                    <CalendarDays size={16} />
                    Reschedule
                  </button>
                  <button
                    className="visitor-save-button"
                    onClick={() =>
                      updateVisitStatus(viewing.id, 'Checked In')
                    }
                  >
                    <LogIn size={16} />
                    Check In
                  </button>
                </>
              )}

              {viewing.status === 'Checked In' && (
                <button
                  className="visitor-save-button"
                  onClick={() =>
                    updateVisitStatus(viewing.id, 'Completed')
                  }
                >
                  <LogOut size={16} />
                  Check Out
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAMILY REQUEST DETAILS */}

      {viewingFamily && (
        <div
          className="visitor-modal-backdrop"
          onClick={() => setViewingFamily(null)}
        >
          <div
            className="visitor-modal visitor-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="visitor-modal-heading">
              <div>
                <span className="visitor-kicker">
                  FAMILY REGISTRATION
                </span>
                <h3>Application Details</h3>
              </div>

              <button onClick={() => setViewingFamily(null)}>
                <X />
              </button>
            </div>

            <div className="visitor-profile-header">
              <div className="visitor-profile-avatar family-avatar">
                {viewingFamily.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2>{viewingFamily.name}</h2>
                <span>{viewingFamily.requestId}</span>
              </div>

              <StatusBadge status={viewingFamily.status} />
            </div>

            <div className="visitor-detail-grid">
              <Detail icon={<Mail />} label="Email" value={viewingFamily.email} />
              <Detail icon={<Phone />} label="Phone" value={viewingFamily.phone} />
              <Detail icon={<UserRound />} label="Resident" value={viewingFamily.resident} />
              <Detail icon={<Users />} label="Relationship" value={viewingFamily.relationship} />
              <Detail icon={<CalendarDays />} label="Request Date" value={formatDate(viewingFamily.requestDate)} />
              <Detail icon={<ClipboardCheck />} label="Request ID" value={viewingFamily.requestId} />
            </div>

            <div className="visitor-family-note">
              <ShieldCheck size={18} />
              <span>
                Approval in this frontend demo changes the request status only.
                Actual account activation requires backend integration.
              </span>
            </div>

            <div className="visitor-modal-actions">
              <button
                className="visitor-cancel-button"
                onClick={() => setViewingFamily(null)}
              >
                Close
              </button>

              {viewingFamily.status === 'Pending' && (
                <>
                  <button
                    className="visitor-reject-button"
                    onClick={() =>
                      updateFamilyStatus(viewingFamily.id, 'Rejected')
                    }
                  >
                    <XCircle size={16} />
                    Reject
                  </button>

                  <button
                    className="visitor-save-button"
                    onClick={() =>
                      updateFamilyStatus(viewingFamily.id, 'Approved')
                    }
                  >
                    <CheckCircle2 size={16} />
                    Approve Request
                  </button>
                </>
              )}

              {viewingFamily.status !== 'Pending' && (
                <button
                  className="visitor-reject-button"
                  onClick={() => deleteFamilyRequest(viewingFamily.id)}
                >
                  <Trash2 size={16} />
                  Delete Request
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

function SummaryCard({
  icon,
  label,
  value,
  detail
}: {
  icon: ReactNode
  label: string
  value: number
  detail: string
}) {
  return (
    <div className="visitor-stat-card">
      <div className="visitor-stat-top">
        <span>{label}</span>
        {icon}
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`visitor-status ${status.toLowerCase().replace(' ', '-')}`}>
      {status}
    </span>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="visitor-empty">
      <CalendarDays size={35} />
      <strong>{text}</strong>
      <span>Try changing your search or filter.</span>
    </div>
  )
}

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
    <div className="visitor-detail-item">
      <div className="visitor-detail-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}
