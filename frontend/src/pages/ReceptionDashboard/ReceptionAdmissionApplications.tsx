import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Download, Eye, FileText, Plus } from 'lucide-react'

import {
  admissionToday,
  readAdmissions,
  saveAdmissions,
  type Admission,
  type AdmissionGender,
  type AdmissionStatus
} from '../AdminDashboard/admissionData'
import { readRooms } from '../AdminDashboard/roomData'
import { exportCsv } from './exportCsv'
import './ReceptionAdmissionApplications.css'

interface Props { query: string }

type AdmissionForm = Omit<Admission, 'id' | 'applicationId'>

const emptyForm: AdmissionForm = {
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
  admissionDate: admissionToday,
  applicationDate: admissionToday,
  status: 'Pending',
  notes: ''
}

function formatDate(value: string) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ReceptionAdmissionApplications({ query }: Props) {
  const [admissions, setAdmissions] = useState(readAdmissions)
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [viewing, setViewing] = useState<Admission | null>(null)
  const [form, setForm] = useState<AdmissionForm>({ ...emptyForm })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const rooms = readRooms()

  const filtered = useMemo(() => admissions.filter(application => {
    const text = `${application.applicationId} ${application.fullName} ${application.phone} ${application.guardianName} ${application.guardianPhone} ${application.address} ${application.status}`.toLowerCase()
    return text.includes(query.trim().toLowerCase()) &&
      (statusFilter === 'All' || application.status === statusFilter)
  }), [admissions, query, statusFilter])

  const persist = (updated: Admission[], notice: string) => {
    try {
      saveAdmissions(updated)
      setAdmissions(updated)
      setMessage(notice)
      setError('')
      return true
    } catch (saveError) {
      console.error('Unable to save admission applications.', saveError)
      setError('Could not save this application update. Please try again.')
      return false
    }
  }

  const openNewApplication = () => {
    setForm({ ...emptyForm, applicationDate: admissionToday, admissionDate: admissionToday })
    setShowForm(true)
    setError('')
  }

  const createApplication = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextNumber = admissions.reduce((maximum, item) => {
      const number = Number(item.applicationId.replace('ADM-', ''))
      return Number.isNaN(number) ? maximum : Math.max(maximum, number)
    }, 0) + 1
    const record: Admission = {
      ...form,
      id: Date.now(),
      applicationId: `ADM-${String(nextNumber).padStart(3, '0')}`,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      guardianName: form.guardianName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      allocatedRoom: form.allocatedRoom.trim(),
      notes: form.notes.trim()
    }
    if (persist([record, ...admissions], 'Admission application added.')) {
      setShowForm(false)
      setForm({ ...emptyForm })
    }
  }

  const updateStatus = (application: Admission, status: AdmissionStatus) => {
    if (status === 'Approved' && !application.allocatedRoom.trim()) {
      setError('Assign an available room before approving this application.')
      return
    }
    if (status === 'Approved' && admissions.some(item =>
      item.id !== application.id &&
      item.status === 'Approved' &&
      item.allocatedRoom.trim().toLowerCase() === application.allocatedRoom.trim().toLowerCase()
    )) {
      setError('That room is already assigned to another approved application.')
      return
    }
    const updated = admissions.map(item => item.id === application.id ? { ...item, status } : item)
    persist(updated, `Application status changed to ${status}.`)
  }

  const downloadCsv = () => exportCsv('old-home-admission-applications', [
    'Application ID', 'Applicant', 'Gender', 'Age', 'Date of Birth', 'Phone',
    'Address', 'Guardian', 'Guardian Phone', 'Relationship', 'Medical Condition',
    'Care Requirement', 'Preferred Room', 'Allocated Room', 'Application Date',
    'Expected Admission Date', 'Status', 'Notes'
  ], filtered.map(item => [
    item.applicationId, item.fullName, item.gender, item.age, item.dateOfBirth,
    item.phone, item.address, item.guardianName, item.guardianPhone, item.relationship,
    item.medicalCondition, item.careRequirement, item.preferredRoom, item.allocatedRoom,
    item.applicationDate, item.admissionDate, item.status, item.notes
  ]))

  return (
    <div className="reception-admissions-page">
      <div className="reception-page-heading">
        <div><span className="reception-kicker">RESIDENT INTAKE</span><h2>Admission Applications</h2><p>Create, review and update admission applications.</p></div>
        <button type="button" className="reception-primary-button" onClick={openNewApplication}><Plus size={16} />New Application</button>
      </div>
      {message && <div className="reception-message"><CheckCircle2 size={17} />{message}</div>}
      {error && <div className="reception-error" role="alert">{error}</div>}
      <section className="reception-list-panel">
        <div className="reception-list-toolbar">
          <div><h3>Applications</h3><p>{filtered.length} records shown</p></div>
          <div className="reception-toolbar-actions">
            <label className="reception-filter"><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter admission status"><option value="All">All statuses</option><option value="Pending">Pending</option><option value="Under Review">Under Review</option><option value="Approved">Approved</option><option value="Rejected">Rejected</option></select></label>
            <button type="button" className="reception-export-button" onClick={downloadCsv}><Download size={15} />Export CSV</button>
          </div>
        </div>
        <div className="reception-table-wrap">
          <table className="reception-table reception-admissions-table">
            <thead><tr><th>APPLICATION</th><th>APPLICANT</th><th>GUARDIAN</th><th>ROOM</th><th>DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>{filtered.map(application => (
              <tr key={application.id}>
                <td><strong>{application.applicationId}</strong></td>
                <td><strong>{application.fullName}</strong><span>{application.age} yrs · {application.gender} · {application.phone}</span></td>
                <td><strong>{application.guardianName}</strong><span>{application.relationship} · {application.guardianPhone}</span></td>
                <td>{application.allocatedRoom || application.preferredRoom}</td>
                <td>{formatDate(application.applicationDate)}</td>
                <td><span className={`reception-status reception-status-${application.status.toLowerCase().replace(/\s+/g, '-')}`}>{application.status}</span></td>
                <td><div className="reception-row-actions">
                  <button type="button" className="reception-action-neutral" title="View application details" onClick={() => setViewing(application)}><Eye size={15} />View</button>
                  <select className="reception-status-select" aria-label={`Update status for ${application.fullName}`} value={application.status} onChange={event => updateStatus(application, event.target.value as AdmissionStatus)}>
                    <option value="Pending">Pending</option><option value="Under Review">Under Review</option><option value="Approved">Approved</option><option value="Rejected">Rejected</option>
                  </select>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="reception-empty"><FileText size={30} /><strong>No applications found.</strong><span>Try changing the status filter or search.</span></div>}
        </div>
      </section>

      {showForm && <div className="reception-modal-backdrop" onClick={() => setShowForm(false)}>
        <form className="reception-modal reception-admission-modal" onSubmit={createApplication} onClick={event => event.stopPropagation()}>
          <div className="reception-modal-heading"><div><span className="reception-kicker">RESIDENT REGISTRATION</span><h3>New admission application</h3><p>Enter the applicant and guardian information.</p></div><button type="button" aria-label="Close" onClick={() => setShowForm(false)}>×</button></div>
          <div className="reception-form-grid reception-admission-form-grid">
            <label>Applicant full name *<input required value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} /></label>
            <label>Gender<select value={form.gender} onChange={event => setForm({ ...form, gender: event.target.value as AdmissionGender })}><option>Male</option><option>Female</option><option>Other</option></select></label>
            <label>Age *<input required type="number" min="60" value={form.age} onChange={event => setForm({ ...form, age: Number(event.target.value) })} /></label>
            <label>Date of birth<input type="date" value={form.dateOfBirth} onChange={event => setForm({ ...form, dateOfBirth: event.target.value })} /></label>
            <label>Contact number *<input required value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /></label>
            <label>Address *<input required value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} /></label>
            <label>Guardian name *<input required value={form.guardianName} onChange={event => setForm({ ...form, guardianName: event.target.value })} /></label>
            <label>Guardian phone *<input required value={form.guardianPhone} onChange={event => setForm({ ...form, guardianPhone: event.target.value })} /></label>
            <label>Relationship<input value={form.relationship} onChange={event => setForm({ ...form, relationship: event.target.value })} /></label>
            <label>Medical condition<input value={form.medicalCondition} onChange={event => setForm({ ...form, medicalCondition: event.target.value })} /></label>
            <label>Care requirement<input value={form.careRequirement} onChange={event => setForm({ ...form, careRequirement: event.target.value })} /></label>
            <label>Preferred room<input value={form.preferredRoom} onChange={event => setForm({ ...form, preferredRoom: event.target.value })} /></label>
            <label>Allocated room<select value={form.allocatedRoom} onChange={event => setForm({ ...form, allocatedRoom: event.target.value })}><option value="">Not assigned</option>{rooms.filter(room => room.status !== 'Maintenance' && room.occupied < room.capacity).map(room => <option key={room.id} value={room.roomNo}>{room.roomNo} · {room.capacity - room.occupied} beds open</option>)}</select></label>
            <label>Expected admission date<input type="date" value={form.admissionDate} onChange={event => setForm({ ...form, admissionDate: event.target.value })} /></label>
            <label className="reception-form-full">Additional notes<textarea rows={3} value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} /></label>
          </div>
          <div className="reception-modal-actions"><button type="button" className="reception-cancel-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="reception-primary-button"><Plus size={15} />Save Application</button></div>
        </form>
      </div>}

      {viewing && <div className="reception-modal-backdrop" onClick={() => setViewing(null)}>
        <div className="reception-modal reception-admission-details" onClick={event => event.stopPropagation()}>
          <div className="reception-modal-heading"><div><span className="reception-kicker">{viewing.applicationId}</span><h3>Application details</h3></div><button type="button" aria-label="Close" onClick={() => setViewing(null)}>×</button></div>
          <div className="reception-details-grid">
            <Detail label="Applicant" value={viewing.fullName} /><Detail label="Gender / Age" value={`${viewing.gender} · ${viewing.age}`} />
            <Detail label="Phone" value={viewing.phone} /><Detail label="Address" value={viewing.address} />
            <Detail label="Guardian" value={viewing.guardianName} /><Detail label="Guardian phone" value={viewing.guardianPhone} />
            <Detail label="Relationship" value={viewing.relationship || 'Not specified'} /><Detail label="Medical condition" value={viewing.medicalCondition || 'Not specified'} />
            <Detail label="Care requirement" value={viewing.careRequirement} /><Detail label="Room" value={viewing.allocatedRoom || viewing.preferredRoom} />
            <Detail label="Application date" value={formatDate(viewing.applicationDate)} /><Detail label="Admission date" value={formatDate(viewing.admissionDate)} />
          </div>
          <div className="reception-detail-notes"><strong>Notes</strong><p>{viewing.notes || 'No notes recorded.'}</p></div>
        </div>
      </div>}
    </div>
  )
}

function Detail({ label, value }: { label: string, value: string }) {
  return <div className="reception-detail-item"><span>{label}</span><strong>{value}</strong></div>
}
