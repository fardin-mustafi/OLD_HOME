import { useMemo, useState, type FormEvent } from 'react'
import { Package, Search, Plus, Pencil, Trash2 } from 'lucide-react'
import KitchenModal from './KitchenModal'
import {
  getStockStatus,
  initialInventory,
  INVENTORY_STORAGE_KEY,
  type InventoryItem,
  type StockStatus,
  useKitchenData
} from './kitchenData'
import './KitchenInventory.css'

type InventoryForm = Omit<InventoryItem, 'id'>

const emptyForm: InventoryForm = {
  name: '',
  category: '',
  quantity: 0,
  unit: 'kg',
  minimumStock: 0
}

const statuses: Array<'All' | StockStatus> = [
  'All',
  'Available',
  'Low Stock',
  'Out of Stock'
]

export default function KitchenInventory({ admin = false }: { admin?: boolean }) {
  const [items, setItems] = useKitchenData(INVENTORY_STORAGE_KEY, initialInventory)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | StockStatus>('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<InventoryForm>(emptyForm)

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return items.filter(item => {
      const matchesQuery = `${item.name} ${item.category}`.toLowerCase().includes(normalizedQuery)
      return matchesQuery && (filter === 'All' || getStockStatus(item) === filter)
    })
  }, [items, query, filter])

  const counts = useMemo(() => ({
    total: items.length,
    available: items.filter(item => getStockStatus(item) === 'Available').length,
    low: items.filter(item => getStockStatus(item) === 'Low Stock').length,
    out: items.filter(item => getStockStatus(item) === 'Out of Stock').length
  }), [items])

  const openAdd = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  const openEdit = (item: InventoryItem) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimumStock: item.minimumStock
    })
    setShowForm(true)
  }

  const saveItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedItem = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      unit: form.unit.trim()
    }

    if (editingId === null) {
      setItems([{ id: `item-${Date.now()}`, ...normalizedItem }, ...items])
    } else {
      setItems(items.map(item => item.id === editingId ? { ...item, ...normalizedItem } : item))
    }
    setShowForm(false)
  }

  const deleteItem = (item: InventoryItem) => {
    if (!window.confirm(`Delete ${item.name} from kitchen inventory?`)) return
    setItems(items.filter(current => current.id !== item.id))
  }

  return (
    <div className="ki-page">
      <div className="ki-heading">
        <div>
          <span>{admin ? 'MEAL MANAGEMENT' : 'KITCHEN STORAGE'}</span>
          <h1>Kitchen Inventory</h1>
          <p>Monitor ingredients, quantities and minimum stock levels.</p>
        </div>
        <button type="button" onClick={openAdd}><Plus size={16} />Add Item</button>
      </div>

      <section className="ki-stats" aria-label="Inventory summary">
        <button type="button" className={filter === 'All' ? 'selected' : ''} onClick={() => setFilter('All')}>
          <span>Total Items</span><strong>{counts.total}</strong>
        </button>
        <button type="button" className={filter === 'Available' ? 'selected' : ''} onClick={() => setFilter('Available')}>
          <span>Available Items</span><strong>{counts.available}</strong>
        </button>
        <button type="button" className={filter === 'Low Stock' ? 'selected' : ''} onClick={() => setFilter('Low Stock')}>
          <span>Low Stock</span><strong>{counts.low}</strong>
        </button>
        <button type="button" className={filter === 'Out of Stock' ? 'selected' : ''} onClick={() => setFilter('Out of Stock')}>
          <span>Out of Stock</span><strong>{counts.out}</strong>
        </button>
      </section>

      <section className="ki-card">
        <div className="ki-card-head">
          <h3>Inventory Items</h3>
          <div className="ki-tools">
            <label><Search size={16} /><input placeholder="Search items" value={query} onChange={event => setQuery(event.target.value)} /></label>
            <select aria-label="Filter inventory by stock status" value={filter} onChange={event => setFilter(event.target.value as 'All' | StockStatus)}>
              {statuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </div>
        </div>
        <div className="ki-table-wrap">
          <table className="ki-table">
            <thead>
              <tr>
                <th>Item Name</th><th>Category</th><th>Quantity</th><th>Unit</th>
                <th>Minimum Stock Level</th><th>Stock Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map(item => {
                const status = getStockStatus(item)
                return (
                  <tr key={item.id}>
                    <td><span className="ki-item-name"><Package size={16} />{item.name}</span></td>
                    <td>{item.category}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unit}</td>
                    <td>{item.minimumStock} {item.unit}</td>
                    <td><span className={`ki-status ${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span></td>
                    <td>
                      <div className="ki-actions">
                        <button type="button" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`}><Pencil size={14} />Edit</button>
                        <button type="button" className="delete" onClick={() => deleteItem(item)} aria-label={`Delete ${item.name}`}><Trash2 size={14} />Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {visibleItems.length === 0 && <p className="ki-empty">No inventory items match these filters.</p>}
        </div>
      </section>

      {showForm && (
        <KitchenModal title={editingId === null ? 'Add Inventory Item' : 'Edit Inventory Item'} section="KITCHEN STOCK" onClose={() => setShowForm(false)}>
          <form onSubmit={saveItem}>
            <div className="km-form-grid">
              <label>Food Item *<input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Enter item name" /></label>
              <label>Category *<input required value={form.category} onChange={event => setForm({ ...form, category: event.target.value })} placeholder="e.g. Produce" /></label>
              <label>Available Quantity *<input required type="number" min="0" step="any" value={form.quantity} onChange={event => setForm({ ...form, quantity: Number(event.target.value) })} /></label>
              <label>Unit *<input required value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} placeholder="e.g. kg, litres, pcs" /></label>
              <label>Minimum Stock Level *<input required type="number" min="0" step="any" value={form.minimumStock} onChange={event => setForm({ ...form, minimumStock: Number(event.target.value) })} /></label>
            </div>
            <div className="km-modal-actions">
              <button type="button" className="km-cancel" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="km-submit"><Pencil size={15} />{editingId === null ? 'Add Item' : 'Save Changes'}</button>
            </div>
          </form>
        </KitchenModal>
      )}
    </div>
  )
}
