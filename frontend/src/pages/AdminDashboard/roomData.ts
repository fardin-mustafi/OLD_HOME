export type Room = {
  id: number
  roomNo: string
  type: string
  floor: string
  capacity: number
  occupied: number
  status: 'Available' | 'Full' | 'Maintenance'
  description: string
}

export const ROOM_KEY = 'oldhome_rooms'

export const initialRooms: Room[] = [
  { id: 1, roomNo: 'A-101', type: 'Shared', floor: '1st Floor', capacity: 2, occupied: 2, status: 'Full', description: 'Shared room with attached bathroom.' },
  { id: 2, roomNo: 'A-102', type: 'Single', floor: '1st Floor', capacity: 1, occupied: 1, status: 'Full', description: 'Single occupancy room.' },
  { id: 3, roomNo: 'A-103', type: 'Shared', floor: '1st Floor', capacity: 2, occupied: 1, status: 'Available', description: 'Shared room with one available bed.' },
  { id: 4, roomNo: 'B-201', type: 'Single', floor: '2nd Floor', capacity: 1, occupied: 1, status: 'Full', description: 'Single occupancy room.' },
  { id: 5, roomNo: 'B-204', type: 'Shared', floor: '2nd Floor', capacity: 3, occupied: 1, status: 'Available', description: 'Large shared room.' },
  { id: 6, roomNo: 'C-301', type: 'Single', floor: '3rd Floor', capacity: 1, occupied: 0, status: 'Available', description: 'Single room for resident accommodation.' },
  { id: 7, roomNo: 'C-302', type: 'Shared', floor: '3rd Floor', capacity: 2, occupied: 0, status: 'Maintenance', description: 'Temporarily unavailable for maintenance.' }
]

export function readRooms(): Room[] {
  try {
    const saved = localStorage.getItem(ROOM_KEY)
    if (saved === null) return [...initialRooms]

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed) || !parsed.every(isRoomRecord)) {
      throw new TypeError('Stored room records have an invalid format.')
    }

    return parsed
  } catch (error) {
    console.error('Unable to read room records from local storage.', error)
    return [...initialRooms]
  }
}

function isRoomRecord(value: unknown): value is Room {
  if (typeof value !== 'object' || value === null) return false
  const room = value as Record<string, unknown>

  return typeof room.id === 'number' &&
    typeof room.roomNo === 'string' &&
    typeof room.type === 'string' &&
    typeof room.floor === 'string' &&
    typeof room.capacity === 'number' &&
    typeof room.occupied === 'number' &&
    (room.status === 'Available' || room.status === 'Full' || room.status === 'Maintenance') &&
    typeof room.description === 'string'
}

export function saveRooms(rooms: Room[]) {
  localStorage.setItem(ROOM_KEY, JSON.stringify(rooms))
}
