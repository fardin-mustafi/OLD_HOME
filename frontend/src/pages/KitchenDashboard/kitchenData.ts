import { useEffect, useState } from 'react'

export type InventoryItem = {
  id: string
  name: string
  category: string
  quantity: number
  unit: string
  minimumStock: number
}

export type StockStatus = 'Available' | 'Low Stock' | 'Out of Stock'
export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Received'

export type StockRequest = {
  id: string
  item: string
  quantity: number
  unit: string
  reason: string
  status: RequestStatus
  createdAt: string
  rejectionReason?: string
}

export const INVENTORY_STORAGE_KEY = 'oldhome_kitchen_inventory'
export const REQUESTS_STORAGE_KEY = 'oldhome_kitchen_stock_requests'

export const initialInventory: InventoryItem[] = [
  { id: 'rice', name: 'Rice', category: 'Grains', quantity: 120, unit: 'kg', minimumStock: 30 },
  { id: 'fish', name: 'Fish', category: 'Protein', quantity: 18, unit: 'kg', minimumStock: 20 },
  { id: 'vegetables', name: 'Vegetables', category: 'Produce', quantity: 32, unit: 'kg', minimumStock: 15 },
  { id: 'milk', name: 'Milk', category: 'Dairy', quantity: 0, unit: 'litres', minimumStock: 10 }
]

export const initialRequests: StockRequest[] = [
  {
    id: 'demo-request-1',
    item: 'Fish',
    quantity: 20,
    unit: 'kg',
    reason: 'Regular meal preparation',
    status: 'Pending',
    createdAt: '2025-01-15T09:00:00.000Z'
  },
  {
    id: 'demo-request-2',
    item: 'Vegetable Oil',
    quantity: 10,
    unit: 'litres',
    reason: 'Low stock',
    status: 'Approved',
    createdAt: '2025-01-14T11:30:00.000Z'
  }
]

export function getStockStatus(item: InventoryItem): StockStatus {
  if (item.quantity <= 0) return 'Out of Stock'
  if (item.quantity <= item.minimumStock) return 'Low Stock'
  return 'Available'
}

function readStoredList<T>(key: string, initialValue: T[]): T[] {
  try {
    const stored = localStorage.getItem(key)
    if (stored === null) return initialValue

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      throw new TypeError(`Stored data for ${key} is not a list.`)
    }
    return parsed as T[]
  } catch (error) {
    console.error(`Unable to read ${key} from local storage.`, error)
    return initialValue
  }
}

export function useKitchenData<T>(
  key: string,
  initialValue: T[]
): [T[], (nextValue: T[]) => void] {
  const [value, setValue] = useState<T[]>(() => readStoredList(key, initialValue))
  const eventName = `oldhome:kitchen-data:${key}`

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key) setValue(readStoredList(key, initialValue))
    }
    const handleSameTabUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ value: T[] }>).detail
      if (detail) setValue(detail.value)
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener(eventName, handleSameTabUpdate)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener(eventName, handleSameTabUpdate)
    }
  }, [eventName, initialValue, key])

  const update = (nextValue: T[]) => {
    localStorage.setItem(key, JSON.stringify(nextValue))
    setValue(nextValue)
    window.dispatchEvent(new CustomEvent(eventName, { detail: { value: nextValue } }))
  }

  return [value, update]
}
