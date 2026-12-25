import type { ResidentMeal, ResidentMealType } from './residentDemoData'
import { residentDemoProfile } from './residentDemoData'

export const EMERGENCY_ALERTS_KEY = 'oldhome_emergency_alerts'
export const MEALS_KEY = 'oldhome_meals'
export const MEAL_SELECTIONS_KEY = 'oldhome_meal_selections'
export const MOOD_CHECKINS_KEY = 'resident_mood_checkins'
export const RESIDENT_PROFILE_KEY = 'resident_profile'

export interface ResidentContact {
  email: string
  emergencyContactName: string
  emergencyContactRelationship: string
  emergencyContactPhone: string
}

export type EmergencyPriority = 'Critical' | 'High' | 'Medium' | 'Low'
export type EmergencyStatus = 'Pending' | 'Responding' | 'Resolved'

export interface EmergencyRecord {
  id: number
  alertId: string
  resident: string
  room: string
  type: string
  priority: EmergencyPriority
  date: string
  time: string
  description: string
  assignedStaff: string
  contact: string
  status: EmergencyStatus
  resolution: string
  emergencyType?: string
  contactNumber?: string
  location?: string
}

export interface NurseEmergencyRecord {
  id: number
  alertId?: string
  resident: string
  room: string
  emergencyType: string
  priority: EmergencyPriority
  date: string
  time: string
  description: string
  assignedStaff: string
  contactNumber: string
  location: string
  status: EmergencyStatus
  resolution?: string
}

export interface MealSelection {
  id: number
  resident: string
  date: string
  mealType: ResidentMealType
  mealName: string
  specialRequest: string
  allergy: string
  status: 'Pending' | 'Confirmed' | 'Served'
}

export type ResidentMood = 'Good' | 'Okay' | 'Tired' | 'Unwell'

export interface MoodCheckin {
  resident: string
  date: string
  mood: ResidentMood
  timestamp: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readJson(key: string): unknown {
  try {
    const saved = localStorage.getItem(key)
    return saved === null ? null : JSON.parse(saved) as unknown
  } catch (error) {
    console.error(`Unable to read ${key} from local storage.`, error)
    return null
  }
}

function isEmergencyStatus(value: unknown): value is EmergencyStatus {
  return value === 'Pending' || value === 'Responding' || value === 'Resolved'
}

function isEmergencyPriority(value: unknown): value is EmergencyPriority {
  return value === 'Critical' || value === 'High' || value === 'Medium' || value === 'Low'
}

function normalizeEmergencyRecord(value: unknown, index: number): EmergencyRecord | null {
  if (!isRecord(value)) return null
  const id = typeof value.id === 'number' ? value.id : index + 1
  const resident = typeof value.resident === 'string' ? value.resident : ''
  const room = typeof value.room === 'string' ? value.room : ''
  const type = typeof value.type === 'string'
    ? value.type
    : typeof value.emergencyType === 'string' ? value.emergencyType : ''
  const contact = typeof value.contact === 'string'
    ? value.contact
    : typeof value.contactNumber === 'string' ? value.contactNumber : ''
  const priority = isEmergencyPriority(value.priority) ? value.priority : 'High'
  const status = isEmergencyStatus(value.status) ? value.status : 'Pending'

  if (!resident || !room || !type) return null

  const alertId = typeof value.alertId === 'string'
    ? value.alertId
    : `EMG-${String(id).padStart(3, '0')}`
  const location = typeof value.location === 'string' ? value.location : room
  return {
    id,
    alertId,
    resident,
    room,
    type,
    priority,
    date: typeof value.date === 'string' ? value.date : '',
    time: typeof value.time === 'string' ? value.time : '',
    description: typeof value.description === 'string' ? value.description : '',
    assignedStaff: typeof value.assignedStaff === 'string' ? value.assignedStaff : '',
    contact,
    status,
    resolution: typeof value.resolution === 'string' ? value.resolution : '',
    emergencyType: type,
    contactNumber: contact,
    location
  }
}

function normalizeEmergencyList(values: unknown): EmergencyRecord[] {
  if (!Array.isArray(values)) return []
  return values
    .map((value, index) => normalizeEmergencyRecord(value, index))
    .filter((record): record is EmergencyRecord => record !== null)
}

// Nurse and Admin share this key but historically used different field names; normalize both into the Admin schema and keep Nurse aliases when saving.
export function readEmergencyRecords(fallback: readonly unknown[] = []): EmergencyRecord[] {
  const saved = readJson(EMERGENCY_ALERTS_KEY)
  if (saved === null) return normalizeEmergencyList(fallback)
  if (!Array.isArray(saved)) {
    console.error('Stored emergency alerts have an invalid format.')
    return normalizeEmergencyList(fallback)
  }
  return normalizeEmergencyList(saved)
}

export function saveEmergencyRecords(records: EmergencyRecord[]) {
  const compatibleRecords = records.map(record => ({
    ...record,
    emergencyType: record.type,
    contactNumber: record.contact,
    location: record.location || record.room
  }))
  localStorage.setItem(EMERGENCY_ALERTS_KEY, JSON.stringify(compatibleRecords))
}

export function readNurseEmergencyRecords(fallback: readonly unknown[] = []): NurseEmergencyRecord[] {
  return readEmergencyRecords(fallback).map(record => ({
    id: record.id,
    alertId: record.alertId,
    resident: record.resident,
    room: record.room,
    emergencyType: record.type,
    priority: record.priority,
    date: record.date,
    time: record.time,
    description: record.description,
    assignedStaff: record.assignedStaff,
    contactNumber: record.contact,
    location: record.location || record.room,
    status: record.status,
    resolution: record.resolution
  }))
}

export function saveNurseEmergencyRecords(records: NurseEmergencyRecord[]) {
  const existing = readEmergencyRecords()
  let nextAlertNumber = existing.reduce((max, record) => {
    const number = Number(record.alertId.replace('EMG-', ''))
    return Number.isNaN(number) ? max : Math.max(max, number)
  }, 0)

  const compatibleRecords = records.map(record => {
    const previous = existing.find(item => item.id === record.id)
    let alertId = record.alertId || previous?.alertId
    if (!alertId) {
      nextAlertNumber += 1
      alertId = `EMG-${String(nextAlertNumber).padStart(3, '0')}`
    }

    return {
      id: record.id,
      alertId,
      resident: record.resident,
      room: record.room,
      type: record.emergencyType,
      priority: record.priority,
      date: record.date,
      time: record.time,
      description: record.description,
      assignedStaff: record.assignedStaff,
      contact: record.contactNumber,
      status: record.status,
      resolution: record.resolution || '',
      location: record.location
    }
  })

  saveEmergencyRecords(compatibleRecords)
}

export function createResidentEmergencyRecord(
  existing: EmergencyRecord[],
  time = new Date()
): EmergencyRecord {
  const id = existing.reduce((max, record) => Math.max(max, record.id), 0) + 1
  const alertNumber = existing.reduce((max, record) => {
    const number = Number(record.alertId.replace('EMG-', ''))
    return Number.isNaN(number) ? max : Math.max(max, number)
  }, 0) + 1
  const date = `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, '0')}-${String(time.getDate()).padStart(2, '0')}`
  const record: EmergencyRecord = {
    id,
    alertId: `EMG-${String(alertNumber).padStart(3, '0')}`,
    resident: residentDemoProfile.name,
    room: residentDemoProfile.room,
    type: 'Resident Emergency Request',
    priority: 'Critical',
    date,
    time: time.toTimeString().slice(0, 5),
    description: 'Resident requested urgent assistance from the Resident Portal.',
    assignedStaff: 'Unassigned',
    contact: readResidentContact().emergencyContactPhone,
    status: 'Pending',
    resolution: '',
    emergencyType: 'Resident Emergency Request',
    contactNumber: readResidentContact().emergencyContactPhone,
    location: residentDemoProfile.room
  }
  return record
}

function isMealType(value: unknown): value is ResidentMealType {
  return value === 'Breakfast' || value === 'Lunch' || value === 'Dinner' || value === 'Snacks'
}

function isMealRecord(value: unknown): value is ResidentMeal {
  return isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.mealId === 'string' &&
    typeof value.name === 'string' &&
    isMealType(value.type) &&
    typeof value.date === 'string' &&
    typeof value.time === 'string' &&
    typeof value.description === 'string' &&
    typeof value.ingredients === 'string' &&
    typeof value.dietary === 'string' &&
    typeof value.allergies === 'string' &&
    typeof value.servings === 'number' &&
    (value.status === 'Planned' || value.status === 'Preparing' || value.status === 'Ready' || value.status === 'Served') &&
    (value.published === undefined || typeof value.published === 'boolean')
}

export function readResidentMeals(fallback: ResidentMeal[]): ResidentMeal[] {
  const saved = readJson(MEALS_KEY)
  if (saved === null) return fallback
  if (!Array.isArray(saved) || !saved.every(isMealRecord)) {
    console.error('Stored meal menu has an invalid format.')
    return fallback
  }
  return saved
}

export function saveResidentMeals(meals: ResidentMeal[]) {
  localStorage.setItem(MEALS_KEY, JSON.stringify(meals))
}

function isMealSelection(value: unknown): value is MealSelection {
  return isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.resident === 'string' &&
    typeof value.date === 'string' &&
    isMealType(value.mealType) &&
    typeof value.mealName === 'string' &&
    typeof value.specialRequest === 'string' &&
    typeof value.allergy === 'string' &&
    (value.status === 'Pending' || value.status === 'Confirmed' || value.status === 'Served')
}

export function readMealSelections(): MealSelection[] {
  const saved = readJson(MEAL_SELECTIONS_KEY)
  if (saved === null) return []
  if (!Array.isArray(saved) || !saved.every(isMealSelection)) {
    console.error('Stored meal selections have an invalid format.')
    return []
  }
  return saved
}

export function saveMealSelections(selections: MealSelection[]) {
  localStorage.setItem(MEAL_SELECTIONS_KEY, JSON.stringify(selections))
}

export function isMealChoiceType(value: string): value is ResidentMealType {
  return isMealType(value)
}

export function saveMealChoice(
  existing: MealSelection[],
  selection: Omit<MealSelection, 'id' | 'status'>
): MealSelection[] {
  const previous = existing.find(item =>
    item.resident === selection.resident &&
    item.date === selection.date &&
    item.mealType === selection.mealType
  )
  const id = previous?.id ??
    existing.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const updatedSelection: MealSelection = { ...selection, id, status: 'Pending' }
  return previous
    ? existing.map(item => item.id === previous.id ? updatedSelection : item)
    : [updatedSelection, ...existing]
}

function isMood(value: unknown): value is ResidentMood {
  return value === 'Good' || value === 'Okay' || value === 'Tired' || value === 'Unwell'
}

function isMoodCheckin(value: unknown): value is MoodCheckin {
  return isRecord(value) &&
    typeof value.resident === 'string' &&
    typeof value.date === 'string' &&
    isMood(value.mood) &&
    typeof value.timestamp === 'string'
}

export function readMoodCheckins(): MoodCheckin[] {
  const saved = readJson(MOOD_CHECKINS_KEY)
  if (saved === null) return []
  if (!Array.isArray(saved) || !saved.every(isMoodCheckin)) {
    console.error('Stored resident mood check-ins have an invalid format.')
    return []
  }
  return saved
}

export function saveDailyMood(
  checkins: MoodCheckin[],
  mood: ResidentMood,
  time = new Date()
): MoodCheckin[] {
  const date = `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, '0')}-${String(time.getDate()).padStart(2, '0')}`
  const entry: MoodCheckin = {
    resident: residentDemoProfile.name,
    date,
    mood,
    timestamp: time.toISOString()
  }
  const existing = checkins.find(item => item.resident === entry.resident && item.date === date)
  return existing
    ? checkins.map(item => item.resident === entry.resident && item.date === date ? entry : item)
    : [entry, ...checkins]
}

export function saveMoodCheckins(checkins: MoodCheckin[]) {
  localStorage.setItem(MOOD_CHECKINS_KEY, JSON.stringify(checkins))
}

export function readResidentContact(): ResidentContact {
  const saved = readJson(RESIDENT_PROFILE_KEY)
  if (!isRecord(saved)) {
    return {
      email: residentDemoProfile.email,
      emergencyContactName: residentDemoProfile.emergencyContactName,
      emergencyContactRelationship: residentDemoProfile.emergencyContactRelationship,
      emergencyContactPhone: residentDemoProfile.emergencyContactPhone
    }
  }
  if (
    typeof saved.emergencyContactName !== 'string' ||
    typeof saved.emergencyContactRelationship !== 'string' ||
    typeof saved.emergencyContactPhone !== 'string'
  ) {
    console.error('Stored resident profile contact has an invalid format.')
    return {
      email: residentDemoProfile.email,
      emergencyContactName: residentDemoProfile.emergencyContactName,
      emergencyContactRelationship: residentDemoProfile.emergencyContactRelationship,
      emergencyContactPhone: residentDemoProfile.emergencyContactPhone
    }
  }
  return {
    email: typeof saved.email === 'string' ? saved.email : residentDemoProfile.email,
    emergencyContactName: saved.emergencyContactName,
    emergencyContactRelationship: saved.emergencyContactRelationship,
    emergencyContactPhone: saved.emergencyContactPhone
  }
}

export function saveResidentContact(contact: ResidentContact) {
  localStorage.setItem(RESIDENT_PROFILE_KEY, JSON.stringify(contact))
}
