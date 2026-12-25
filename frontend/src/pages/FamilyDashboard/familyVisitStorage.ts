import { initialVisitors, VISITOR_KEY, type Visitor, type VisitStatus } from '../AdminDashboard/visitorData'

const visitorStatuses: readonly VisitStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
  'Declined',
  'Rescheduled',
  'Checked In',
  'Completed'
]

function isVisitStatus(value: unknown): value is VisitStatus {
  return typeof value === 'string' &&
    visitorStatuses.some(status => status === value)
}

function isVisitorRecord(value: unknown): value is Visitor {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>
  return typeof record.id === 'number' &&
    typeof record.visitorId === 'string' &&
    typeof record.name === 'string' &&
    typeof record.email === 'string' &&
    typeof record.phone === 'string' &&
    typeof record.resident === 'string' &&
    typeof record.relationship === 'string' &&
    typeof record.visitDate === 'string' &&
    typeof record.visitTime === 'string' &&
    typeof record.purpose === 'string' &&
    isVisitStatus(record.status)
}

export function readVisitorRecords(): Visitor[] {
  try {
    const saved = localStorage.getItem(VISITOR_KEY)
    if (saved === null) return [...initialVisitors]
    const data: unknown = JSON.parse(saved)
    if (!Array.isArray(data) || !data.every(isVisitorRecord)) {
      throw new TypeError('Stored visitor records have an invalid format.')
    }
    return data
  } catch (error) {
    console.error('Unable to read visitor bookings from local storage.', error)
    return [...initialVisitors]
  }
}

export function saveVisitorRecords(records: Visitor[]) {
  localStorage.setItem(VISITOR_KEY, JSON.stringify(records))
}
