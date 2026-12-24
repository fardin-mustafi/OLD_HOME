export type AdmissionStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected'
export type AdmissionGender = 'Male' | 'Female' | 'Other'

export type Admission = {
  id: number
  applicationId: string
  fullName: string
  gender: AdmissionGender
  age: number
  dateOfBirth: string
  phone: string
  address: string
  guardianName: string
  guardianPhone: string
  relationship: string
  medicalCondition: string
  careRequirement: string
  preferredRoom: string
  allocatedRoom: string
  admissionDate: string
  applicationDate: string
  status: AdmissionStatus
  notes: string
}

export const ADMISSION_KEY = 'oldhome_admissions'
export const admissionToday = new Date().toISOString().slice(0, 10)

export const initialAdmissions: Admission[] = [
  {
    id: 1,
    applicationId: 'ADM-001',
    fullName: 'Abdul Hamid',
    gender: 'Male',
    age: 76,
    dateOfBirth: '1950-04-12',
    phone: '01700000011',
    address: 'Dhaka, Bangladesh',
    guardianName: 'Rahim Ahmed',
    guardianPhone: '01700000012',
    relationship: 'Son',
    medicalCondition: 'Hypertension',
    careRequirement: 'Regular assistance',
    preferredRoom: 'Single Room',
    allocatedRoom: 'A-103',
    admissionDate: admissionToday,
    applicationDate: admissionToday,
    status: 'Approved',
    notes: 'Regular health monitoring required.'
  },
  {
    id: 2,
    applicationId: 'ADM-002',
    fullName: 'Amina Begum',
    gender: 'Female',
    age: 69,
    dateOfBirth: '1957-02-18',
    phone: '01700000013',
    address: 'Chattogram, Bangladesh',
    guardianName: 'Salma Akter',
    guardianPhone: '01700000014',
    relationship: 'Daughter',
    medicalCondition: 'Diabetes',
    careRequirement: 'Medication assistance',
    preferredRoom: 'Shared Room',
    allocatedRoom: '',
    admissionDate: admissionToday,
    applicationDate: admissionToday,
    status: 'Pending',
    notes: 'Dietary monitoring required.'
  },
  {
    id: 3,
    applicationId: 'ADM-003',
    fullName: 'Karim Uddin',
    gender: 'Male',
    age: 82,
    dateOfBirth: '1944-06-20',
    phone: '01700000015',
    address: 'Sylhet, Bangladesh',
    guardianName: 'Hasan Karim',
    guardianPhone: '01700000016',
    relationship: 'Son',
    medicalCondition: 'Mobility difficulties',
    careRequirement: 'Full-time assistance',
    preferredRoom: 'Medical Care Room',
    allocatedRoom: '',
    admissionDate: admissionToday,
    applicationDate: admissionToday,
    status: 'Under Review',
    notes: 'Assessment required before admission.'
  }
]

export function readAdmissions(): Admission[] {
  try {
    const saved = localStorage.getItem(ADMISSION_KEY)
    if (saved === null) return [...initialAdmissions]

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) {
      throw new TypeError('Stored admission records have an invalid format.')
    }

    return parsed as Admission[]
  } catch (error) {
    console.error('Unable to read admission records from local storage.', error)
    return [...initialAdmissions]
  }
}

export function saveAdmissions(admissions: Admission[]) {
  localStorage.setItem(ADMISSION_KEY, JSON.stringify(admissions))
}
