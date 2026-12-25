export type VisitStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Declined'
  | 'Rescheduled'
  | 'Checked In'
  | 'Completed'

export interface Visitor {
  id: number
  visitorId: string
  name: string
  email: string
  phone: string
  resident: string
  relationship: string
  visitDate: string
  visitTime: string
  purpose: string
  status: VisitStatus
  checkedInAt?: string
  checkedOutAt?: string
}

export const VISITOR_KEY = 'oldhome_visitors'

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
    isVisitStatus(record.status) &&
    (record.checkedInAt === undefined || typeof record.checkedInAt === 'string') &&
    (record.checkedOutAt === undefined || typeof record.checkedOutAt === 'string')
}

export function readVisitorRecords(): Visitor[] {
  try {
    const saved = localStorage.getItem(VISITOR_KEY)
    if (saved === null) return [...initialVisitors]

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed) || !parsed.every(isVisitorRecord)) {
      throw new TypeError('Stored visitor records have an invalid format.')
    }

    return parsed
  } catch (error) {
    console.error('Unable to read visitor bookings from local storage.', error)
    return [...initialVisitors]
  }
}

export function saveVisitorRecords(records: Visitor[]) {
  localStorage.setItem(VISITOR_KEY, JSON.stringify(records))
}

export const initialVisitors: Visitor[] = [
  {
    id: 1,
    visitorId: 'VIS-001',
    name: 'Rahim Ahmed',
    email: 'rahim@example.com',
    phone: '01712345678',
    resident: 'Abdul Karim',
    relationship: 'Son',
    visitDate: '2026-12-24',
    visitTime: '10:00',
    purpose: 'Family visit',
    status: 'Approved'
  },
  {
    id: 2,
    visitorId: 'VIS-002',
    name: 'Salma Begum',
    email: 'salma@example.com',
    phone: '01812345678',
    resident: 'Fatema Begum',
    relationship: 'Daughter',
    visitDate: '2026-12-24',
    visitTime: '11:30',
    purpose: 'Family visit',
    status: 'Pending'
  },
  {
    id: 3,
    visitorId: 'VIS-003',
    name: 'Karim Hossain',
    email: 'karim@example.com',
    phone: '01912345678',
    resident: 'Mohammad Ali',
    relationship: 'Brother',
    visitDate: '2026-12-22',
    visitTime: '15:00',
    purpose: 'Personal visit',
    status: 'Completed'
  },
  {
    id: 4,
    visitorId: 'VIS-004',
    name: 'Nadia Islam',
    email: 'nadia@example.com',
    phone: '01612345678',
    resident: 'Ayesha Khatun',
    relationship: 'Niece',
    visitDate: '2026-12-25',
    visitTime: '14:00',
    purpose: 'Family visit',
    status: 'Pending'
  }
]
