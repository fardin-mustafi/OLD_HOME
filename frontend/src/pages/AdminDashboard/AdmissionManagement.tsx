
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  UserPlus, Users, ClipboardList, CheckCircle2, Clock,
  XCircle, Search, Filter, Download, Plus, Eye,
  Pencil, Trash2, X, BedDouble, HeartPulse, FileText
} from 'lucide-react'

import './AdmissionManagement.css'

import {
  admissionToday as today,
  readAdmissions as loadData,
  saveAdmissions,
  type Admission,
  type AdmissionGender as Gender,
  type AdmissionStatus as Status
} from './admissionData'

const emptyForm: Omit<Admission, 'id' | 'applicationId'> = {
  fullName: '',
  gender: 'Male',
  age: 60,
  dateOfBirth: '',
  phone: '',
  address: '',
  guardianName: '',
  guardianPhone: '',
  relationship: '',
  medicalCondition: '',
  careRequirement: 'Regular assistance',
  preferredRoom: 'Shared Room',
  allocatedRoom: '',
  admissionDate: today,
  applicationDate: today,
  status: 'Pending',
  notes: ''
}

const roomOptions = [
  'Shared Room',
  'Single Room',
  'Medical Care Room',
  'Special Care Room'
]

const careOptions = [
  'Independent',
  'Regular assistance',
  'Medication assistance',
  'Mobility assistance',
  'Full-time assistance',
  'Special medical care'
]

function makeDate(value: string) {
  if (!value) return '—'

  const date = new Date(value + 'T00:00:00')

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export default function AdmissionManagement() {
  const [admissions, setAdmissions] = useState<Admission[]>(loadData)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [genderFilter, setGenderFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Admission | null>(null)

  const [form, setForm] = useState({ ...emptyForm })
  const [message, setMessage] = useState('')

  useEffect(() => {
    try {
      saveAdmissions(admissions)
    } catch (error) {
      console.error('Could not save admission data:', error)
      setMessage('Unable to save data in browser storage.')
    }
  }, [admissions])

  const total = admissions.length
  const pending = admissions.filter(a => a.status === 'Pending').length
  const reviewing = admissions.filter(a => a.status === 'Under Review').length
  const approved = admissions.filter(a => a.status === 'Approved').length
  const rejected = admissions.filter(a => a.status === 'Rejected').length

  const filtered = useMemo(() => {
    return admissions.filter(item => {
      const text = [
        item.applicationId,
        item.fullName,
        item.phone,
        item.guardianName,
        item.guardianPhone,
        item.address
      ].join(' ').toLowerCase()

      return (
        text.includes(search.toLowerCase()) &&
        (statusFilter === 'All' || item.status === statusFilter) &&
        (genderFilter === 'All' || item.gender === genderFilter)
      )
    })
  }, [admissions, search, statusFilter, genderFilter])

  function notify(text: string) {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  function openAdd() {
    setEditingId(null)
    setForm({ ...emptyForm, applicationDate: today })
    setShowForm(true)
  }

  function openEdit(item: Admission) {
    setEditingId(item.id)

    const { id, applicationId, ...rest } = item
    setForm({ ...rest })

    setViewing(null)
    setShowForm(true)
  }

  function saveAdmission(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.guardianName.trim() ||
      !form.guardianPhone.trim()
    ) {
      window.alert('Please complete all required fields.')
      return
    }

    if (!Number.isFinite(form.age) || form.age < 60) {
      window.alert('Resident age must be at least 60.')
      return
    }

    if (
      form.status === 'Approved' &&
      !form.allocatedRoom.trim()
    ) {
      window.alert('Please assign a room before approving admission.')
      return
    }

    if (
      form.status === 'Approved' &&
      admissions.some(a =>
        a.id !== editingId &&
        a.status === 'Approved' &&
        a.allocatedRoom.trim().toLowerCase() ===
          form.allocatedRoom.trim().toLowerCase()
      )
    ) {
      window.alert('This room is already allocated to another resident.')
      return
    }

    const existing = admissions.find(a => a.id === editingId)

    const nextNumber = admissions.reduce((max, item) => {
      const number = Number(item.applicationId.replace('ADM-', ''))
      return Number.isNaN(number) ? max : Math.max(max, number)
    }, 0) + 1

    const record: Admission = {
      ...form,
      id: editingId ?? Date.now(),
      applicationId: existing?.applicationId ??
        `ADM-${String(nextNumber).padStart(3, '0')}`,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      guardianName: form.guardianName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      allocatedRoom: form.allocatedRoom.trim()
    }

    if (editingId !== null) {
      setAdmissions(prev =>
        prev.map(a => a.id === editingId ? record : a)
      )
      notify('Admission application updated successfully.')
    } else {
      setAdmissions(prev => [record, ...prev])
      notify('New admission application created successfully.')
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  function updateStatus(id: number, status: Status) {
    const item = admissions.find(a => a.id === id)
    if (!item) return

    if (status === 'Approved' && !item.allocatedRoom.trim()) {
      window.alert('Please edit the application and assign a room first.')
      return
    }

    if (
      status === 'Approved' &&
      admissions.some(a =>
        a.id !== id &&
        a.status === 'Approved' &&
        a.allocatedRoom.trim().toLowerCase() ===
          item.allocatedRoom.trim().toLowerCase()
      )
    ) {
      window.alert('This room is already allocated to another resident.')
      return
    }

    setAdmissions(prev =>
      prev.map(a => a.id === id ? { ...a, status } : a)
    )

    setViewing(null)
    notify(`Application status changed to ${status}.`)
  }

  function deleteAdmission(id: number) {
    const item = admissions.find(a => a.id === id)
    if (!item) return

    if (!window.confirm(`Delete ${item.applicationId}?`)) return

    setAdmissions(prev => prev.filter(a => a.id !== id))
    setViewing(null)
    notify('Admission application deleted.')
  }

  function exportCSV() {
    const headers = [
      'Application ID',
      'Resident Name',
      'Gender',
      'Age',
      'Phone',
      'Address',
      'Guardian',
      'Guardian Phone',
      'Relationship',
      'Medical Condition',
      'Care Requirement',
      'Preferred Room',
      'Allocated Room',
      'Application Date',
      'Admission Date',
      'Status'
    ]

    const rows = filtered.map(item => [
      item.applicationId,
      item.fullName,
      item.gender,
      item.age,
      item.phone,
      item.address,
      item.guardianName,
      item.guardianPhone,
      item.relationship,
      item.medicalCondition,
      item.careRequirement,
      item.preferredRoom,
      item.allocatedRoom,
      item.applicationDate,
      item.admissionDate,
      item.status
    ])

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\r\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'old-home-admission-report.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="admission-page">

      <div className="admission-heading">
        <div>
          <span className="admission-kicker">
            RESIDENT INTAKE & REGISTRATION
          </span>
          <h2>Admission Management</h2>
          <p>Manage applications, review resident information and allocate rooms.</p>
        </div>

        <button className="admission-primary" onClick={openAdd}>
          <Plus size={17} />
          New Admission
        </button>
      </div>

      {message && (
        <div className="admission-message">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <section className="admission-stats">
        <AdmissionStat icon={<ClipboardList />} label="Total Applications" value={total} detail="All records" />
        <AdmissionStat icon={<Clock />} label="Pending" value={pending} detail="Waiting for review" />
        <AdmissionStat icon={<FileText />} label="Under Review" value={reviewing} detail="Being assessed" />
        <AdmissionStat icon={<CheckCircle2 />} label="Approved" value={approved} detail="Approved admissions" />
        <AdmissionStat icon={<XCircle />} label="Rejected" value={rejected} detail="Rejected applications" />
      </section>

      <section className="admission-notice">
        <div className="admission-notice-icon">
          <HeartPulse size={23} />
        </div>
        <div>
          <strong>Resident Admission Centre</strong>
          <p>
            Review personal information, guardian details, care requirements
            and room availability before approving an application.
          </p>
        </div>
      </section>

      <section className="admission-table-panel">

        <div className="admission-toolbar">
          <div>
            <h3>Admission Applications</h3>
            <p>{filtered.length} applications found</p>
          </div>

          <div className="admission-toolbar-actions">

            <label className="admission-search">
              <Search size={16} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search applicant..."
              />
            </label>

            <label className="admission-filter">
              <Filter size={15} />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>

            <label className="admission-filter">
              <select
                value={genderFilter}
                onChange={e => setGenderFilter(e.target.value)}
              >
                <option value="All">All Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <button className="admission-export" onClick={exportCSV}>
              <Download size={16} />
              Export
            </button>

          </div>
        </div>

        <div className="admission-table-wrap">
          <table className="admission-table">
            <thead>
              <tr>
                <th>APPLICATION</th>
                <th>APPLICANT</th>
                <th>AGE / GENDER</th>
                <th>GUARDIAN</th>
                <th>ROOM</th>
                <th>APPLICATION DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>
                    <strong className="admission-id">
                      {item.applicationId}
                    </strong>
                  </td>

                  <td>
                    <div className="admission-person">
                      <div className="admission-avatar">
                        {item.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{item.fullName}</strong>
                        <span>{item.phone}</span>
                      </div>
                    </div>
                  </td>

                  <td>{item.age} yrs / {item.gender}</td>

                  <td>
                    <div className="admission-person-info">
                      <strong>{item.guardianName}</strong>
                      <span>{item.relationship}</span>
                    </div>
                  </td>

                  <td>{item.allocatedRoom || item.preferredRoom}</td>
                  <td>{makeDate(item.applicationDate)}</td>

                  <td>
                    <AdmissionStatusBadge status={item.status} />
                  </td>

                  <td>
                    <div className="admission-actions">
                      <button title="View" onClick={() => setViewing(item)}>
                        <Eye size={16} />
                      </button>
                      <button title="Edit" onClick={() => openEdit(item)}>
                        <Pencil size={16} />
                      </button>
                      <button
                        title="Delete"
                        className="admission-delete"
                        onClick={() => deleteAdmission(item.id)}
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
            <div className="admission-empty">
              <ClipboardList size={35} />
              <strong>No applications found.</strong>
              <span>Try changing your search or filters.</span>
            </div>
          )}
        </div>
      </section>

      {/* ADD / EDIT FORM */}

      {showForm && (
        <div
          className="admission-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="admission-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="admission-modal-heading">
              <div>
                <span className="admission-kicker">RESIDENT REGISTRATION</span>
                <h3>
                  {editingId !== null
                    ? 'Edit Admission Application'
                    : 'New Admission Application'}
                </h3>
                <p>Enter applicant and guardian information.</p>
              </div>

              <button type="button" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={saveAdmission}>

              <FormSection title="Personal Information" icon={<UserPlus size={17} />}>
                <div className="admission-form-grid">

                  <FormField label="Full Name *">
                    <input required value={form.fullName}
                      onChange={e => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Enter full name" />
                  </FormField>

                  <FormField label="Gender">
                    <select value={form.gender}
                      onChange={e => setForm({ ...form, gender: e.target.value as Gender })}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </FormField>

                  <FormField label="Age *">
                    <input required type="number" min="60" value={form.age}
                      onChange={e => setForm({ ...form, age: Number(e.target.value) })} />
                  </FormField>

                  <FormField label="Date of Birth">
                    <input type="date" value={form.dateOfBirth}
                      onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
                  </FormField>

                  <FormField label="Contact Number *">
                    <input required value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="Resident contact number" />
                  </FormField>

                  <FormField label="Address *">
                    <input required value={form.address}
                      onChange={e => setForm({ ...form, address: e.target.value })}
                      placeholder="Enter full address" />
                  </FormField>

                </div>
              </FormSection>

              <FormSection title="Family / Guardian Information" icon={<Users size={17} />}>
                <div className="admission-form-grid">

                  <FormField label="Guardian Name *">
                    <input required value={form.guardianName}
                      onChange={e => setForm({ ...form, guardianName: e.target.value })} />
                  </FormField>

                  <FormField label="Guardian Phone *">
                    <input required value={form.guardianPhone}
                      onChange={e => setForm({ ...form, guardianPhone: e.target.value })} />
                  </FormField>

                  <FormField label="Relationship">
                    <input value={form.relationship}
                      onChange={e => setForm({ ...form, relationship: e.target.value })}
                      placeholder="Son, Daughter, etc." />
                  </FormField>

                </div>
              </FormSection>

              <FormSection title="Medical & Care Requirements" icon={<HeartPulse size={17} />}>
                <div className="admission-form-grid">

                  <FormField label="Medical Conditions">
                    <input value={form.medicalCondition}
                      onChange={e => setForm({ ...form, medicalCondition: e.target.value })}
                      placeholder="Known medical conditions" />
                  </FormField>

                  <FormField label="Care Requirements">
                    <select value={form.careRequirement}
                      onChange={e => setForm({ ...form, careRequirement: e.target.value })}>
                      {careOptions.map(item => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </FormField>

                </div>
              </FormSection>

              <FormSection title="Room & Admission Information" icon={<BedDouble size={17} />}>
                <div className="admission-form-grid">

                  <FormField label="Preferred Room">
                    <select value={form.preferredRoom}
                      onChange={e => setForm({ ...form, preferredRoom: e.target.value })}>
                      {roomOptions.map(item => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Allocated Room">
                    <input value={form.allocatedRoom}
                      onChange={e => setForm({ ...form, allocatedRoom: e.target.value })}
                      placeholder="e.g. A-101" />
                  </FormField>

                  <FormField label="Application Date">
                    <input type="date" value={form.applicationDate}
                      onChange={e => setForm({ ...form, applicationDate: e.target.value })} />
                  </FormField>

                  <FormField label="Expected Admission Date">
                    <input type="date" value={form.admissionDate}
                      onChange={e => setForm({ ...form, admissionDate: e.target.value })} />
                  </FormField>

                  <FormField label="Application Status">
                    <select value={form.status}
                      onChange={e => setForm({ ...form, status: e.target.value as Status })}>
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </FormField>

                  <FormField label="Additional Notes" full>
                    <textarea rows={3} value={form.notes}
                      onChange={e => setForm({ ...form, notes: e.target.value })}
                      placeholder="Additional information..." />
                  </FormField>

                </div>
              </FormSection>

              <div className="admission-form-note">
                <HeartPulse size={17} />
                Verify resident information, guardian details and room availability before final approval.
              </div>

              <div className="admission-modal-actions">
                <button type="button" className="admission-cancel"
                  onClick={() => setShowForm(false)}>
                  Cancel
                </button>

                <button type="submit" className="admission-primary">
                  <CheckCircle2 size={16} />
                  {editingId !== null ? 'Save Changes' : 'Save Application'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* VIEW DETAILS */}

      {viewing && (
        <div className="admission-modal-backdrop" onClick={() => setViewing(null)}>
          <div
            className="admission-modal admission-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="admission-modal-heading">
              <div>
                <span className="admission-kicker">{viewing.applicationId}</span>
                <h3>Admission Details</h3>
              </div>
              <button onClick={() => setViewing(null)}><X /></button>
            </div>

            <div className="admission-profile">
              <div className="admission-profile-avatar">
                {viewing.fullName.charAt(0)}
              </div>
              <div>
                <h2>{viewing.fullName}</h2>
                <span>{viewing.age} years · {viewing.gender}</span>
              </div>
              <AdmissionStatusBadge status={viewing.status} />
            </div>

            <div className="admission-detail-grid">
              <Detail label="Phone" value={viewing.phone} />
              <Detail label="Date of Birth" value={viewing.dateOfBirth || 'Not provided'} />
              <Detail label="Address" value={viewing.address} />
              <Detail label="Guardian" value={viewing.guardianName} />
              <Detail label="Guardian Phone" value={viewing.guardianPhone} />
              <Detail label="Relationship" value={viewing.relationship || 'Not specified'} />
              <Detail label="Medical Condition" value={viewing.medicalCondition || 'Not specified'} />
              <Detail label="Care Requirement" value={viewing.careRequirement} />
              <Detail label="Preferred Room" value={viewing.preferredRoom} />
              <Detail label="Allocated Room" value={viewing.allocatedRoom || 'Not allocated'} />
              <Detail label="Admission Date" value={makeDate(viewing.admissionDate)} />
            </div>

            <div className="admission-detail-notes">
              <strong>Additional Notes</strong>
              <p>{viewing.notes || 'No additional notes.'}</p>
            </div>

            <div className="admission-modal-actions">

              <button className="admission-cancel"
                onClick={() => openEdit(viewing)}>
                <Pencil size={15} /> Edit Application
              </button>

              {viewing.status === 'Pending' && (
                <button className="admission-review-button"
                  onClick={() => updateStatus(viewing.id, 'Under Review')}>
                  Start Review
                </button>
              )}

              {(viewing.status === 'Pending' || viewing.status === 'Under Review') && (
                <>
                  <button className="admission-reject-button"
                    onClick={() => updateStatus(viewing.id, 'Rejected')}>
                    <XCircle size={15} /> Reject
                  </button>

                  <button className="admission-primary"
                    onClick={() => updateStatus(viewing.id, 'Approved')}>
                    <CheckCircle2 size={15} /> Approve
                  </button>
                </>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  )
}

/* REUSABLE COMPONENTS */

function AdmissionStat({
  icon, label, value, detail
}: {
  icon: ReactNode
  label: string
  value: number
  detail: string
}) {
  return (
    <div className="admission-stat-card">
      <div className="admission-stat-top">
        <span>{label}</span>
        {icon}
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function AdmissionStatusBadge({ status }: { status: Status }) {
  return (
    <span className={`admission-status ${status.toLowerCase().replace(' ', '-')}`}>
      {status}
    </span>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="admission-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function FormSection({
  title, icon, children
}: {
  title: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <div className="admission-form-section">
      <h4>{icon}{title}</h4>
      {children}
    </div>
  )
}

function FormField({
  label, children, full = false
}: {
  label: string
  children: ReactNode
  full?: boolean
}) {
  return (
    <label className={full ? 'admission-full-field' : ''}>
      {label}
      {children}
    </label>
  )
}
