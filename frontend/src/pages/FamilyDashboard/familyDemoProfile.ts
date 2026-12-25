export interface FamilyDemoProfile {
  name: string
  email: string
  phone: string
  relationship: string
  resident: string
  residentRoom: string
  residentAge: number
  residentCondition: string
}

export const familyDemoProfile: FamilyDemoProfile = {
  name: 'Imran Karim',
  email: 'imran@example.com',
  phone: '01933334444',
  relationship: 'Son',
  resident: 'Mohammad Ali',
  residentRoom: 'B-204',
  residentAge: 81,
  residentCondition: 'Monitoring'
}
