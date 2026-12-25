export type ResidentMealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'

export interface ResidentMeal {
  id: number
  mealId: string
  name: string
  type: ResidentMealType
  date: string
  time: string
  description: string
  ingredients: string
  dietary: string
  allergies: string
  servings: number
  status: 'Planned' | 'Preparing' | 'Ready' | 'Served'
  published?: boolean
}

function localDateOffset(daysFromNow: number) {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const residentDemoProfile = {
  id: 'RES-003',
  name: 'Mohammad Ali',
  email: 'mohammad.ali@oldhome.com',
  age: 81,
  room: 'B-204',
  status: 'Monitoring',
  emergencyContactName: 'Imran Karim',
  emergencyContactRelationship: 'Son',
  emergencyContactPhone: '01933334444'
}

export const residentDemoMeals: ResidentMeal[] = [
  {
    id: 1,
    mealId: 'ML-001',
    name: 'Vegetable Khichuri & Egg',
    type: 'Breakfast',
    date: localDateOffset(0),
    time: '08:00',
    description: 'Soft, warm khichuri with vegetables and a boiled egg.',
    ingredients: 'Rice, lentils, vegetables, egg',
    dietary: 'Regular',
    allergies: 'Egg',
    servings: 35,
    status: 'Planned'
  },
  {
    id: 2,
    mealId: 'ML-002',
    name: 'Rice, Fish & Vegetables',
    type: 'Lunch',
    date: localDateOffset(0),
    time: '13:00',
    description: 'Steamed rice with fish curry and seasonal vegetables.',
    ingredients: 'Rice, fish, vegetables, spices',
    dietary: 'Regular',
    allergies: 'Fish',
    servings: 50,
    status: 'Ready'
  },
  {
    id: 3,
    mealId: 'ML-003',
    name: 'Chicken Soup & Soft Rice',
    type: 'Dinner',
    date: localDateOffset(0),
    time: '19:00',
    description: 'Light chicken soup with soft rice.',
    ingredients: 'Chicken, rice, carrots, herbs',
    dietary: 'Soft diet',
    allergies: 'None',
    servings: 40,
    status: 'Planned'
  },
  {
    id: 4,
    mealId: 'ML-004',
    name: 'Banana & Yogurt',
    type: 'Snacks',
    date: localDateOffset(0),
    time: '16:00',
    description: 'Fresh banana with plain yogurt.',
    ingredients: 'Banana, yogurt',
    dietary: 'Regular',
    allergies: 'Dairy',
    servings: 30,
    status: 'Preparing'
  }
]

export const residentMockMedicines = [
  { id: 'med-1', name: 'Morning medication', dose: 'As prescribed', time: '08:00', instruction: 'Take after breakfast.' },
  { id: 'med-2', name: 'Blood pressure medicine', dose: '1 tablet', time: '13:30', instruction: 'Take with water after lunch.' },
  { id: 'med-3', name: 'Evening medication', dose: 'As prescribed', time: '20:00', instruction: 'Take after dinner.' }
]

export const residentMockAppointments = [
  { id: 'apt-1', title: 'Routine health check', date: localDateOffset(1), time: '10:30', location: 'Care Room 1', contact: 'Nurse Sarah' },
  { id: 'apt-2', title: 'Family visit', date: localDateOffset(3), time: '14:00', location: 'Resident lounge', contact: 'Reception desk' }
]

export const residentMockActivities = [
  { id: 'activity-1', title: 'Gentle morning exercise', time: '09:00', location: 'Activity room' },
  { id: 'activity-2', title: 'Garden walk', time: '11:00', location: 'Courtyard' },
  { id: 'activity-3', title: 'Music and social hour', time: '15:30', location: 'Common room' }
]
