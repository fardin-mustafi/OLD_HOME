export type ReceptionDocumentStatus = 'Received' | 'Pending'

export interface ReceptionDocument {
  id: number
  applicationId: string
  applicantName: string
  documentName: string
  status: ReceptionDocumentStatus
  date: string
}

export type AssessmentResult =
  | 'Pending'
  | 'Suitable'
  | 'Further Assessment'
  | 'Not Suitable'

export interface ReceptionAssessment {
  id: number
  applicationId: string
  applicantName: string
  assessmentDate: string
  notes: string
  result: AssessmentResult
}

export const RECEPTION_DOCUMENTS_KEY = 'oldhome_reception_documents'
export const RECEPTION_ASSESSMENTS_KEY = 'oldhome_reception_assessments'

export const receptionDemoProfile = {
  name: 'Sadia Rahman',
  role: 'Reception Officer',
  employeeId: 'REC-001',
  department: 'Reception Services',
  email: 'reception@example.com',
  phone: '01812345678',
  joiningDate: '2025-01-15',
  address: 'Dhaka, Bangladesh'
}

function readList<T>(key: string, isRecord: (value: unknown) => value is T): T[] {
  try {
    const saved = localStorage.getItem(key)
    if (saved === null) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed) || !parsed.every(isRecord)) {
      throw new TypeError(`Stored records for ${key} have an invalid format.`)
    }

    return parsed
  } catch (error) {
    console.error(`Unable to read reception records from ${key}.`, error)
    return []
  }
}

function isDocumentStatus(value: unknown): value is ReceptionDocumentStatus {
  return value === 'Received' || value === 'Pending'
}

function isAssessmentResult(value: unknown): value is AssessmentResult {
  return value === 'Pending' ||
    value === 'Suitable' ||
    value === 'Further Assessment' ||
    value === 'Not Suitable'
}

function isReceptionDocument(value: unknown): value is ReceptionDocument {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'number' &&
    typeof record.applicationId === 'string' &&
    typeof record.applicantName === 'string' &&
    typeof record.documentName === 'string' &&
    isDocumentStatus(record.status) &&
    typeof record.date === 'string'
}

function isReceptionAssessment(value: unknown): value is ReceptionAssessment {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'number' &&
    typeof record.applicationId === 'string' &&
    typeof record.applicantName === 'string' &&
    typeof record.assessmentDate === 'string' &&
    typeof record.notes === 'string' &&
    isAssessmentResult(record.result)
}

export function readReceptionDocuments() {
  return readList(RECEPTION_DOCUMENTS_KEY, isReceptionDocument)
}

export function saveReceptionDocuments(records: ReceptionDocument[]) {
  localStorage.setItem(RECEPTION_DOCUMENTS_KEY, JSON.stringify(records))
}

export function readReceptionAssessments() {
  return readList(RECEPTION_ASSESSMENTS_KEY, isReceptionAssessment)
}

export function saveReceptionAssessments(records: ReceptionAssessment[]) {
  localStorage.setItem(RECEPTION_ASSESSMENTS_KEY, JSON.stringify(records))
}
