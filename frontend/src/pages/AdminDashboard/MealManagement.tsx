
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  Utensils,
  Coffee,
  Sun,
  Moon,
  Plus,
  Search,
  Filter,
  Download,
  Pencil,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  Clock,
  ChefHat,
  Users,
  CalendarDays,
  AlertCircle,
  ClipboardList,
  HeartPulse,
  Package,
  ShoppingBasket
} from 'lucide-react'

import KitchenInventory from '../KitchenDashboard/KitchenInventory'
import KitchenStockRequests from '../KitchenDashboard/KitchenStockRequests'
import {
  getStockStatus,
  initialInventory,
  initialRequests,
  INVENTORY_STORAGE_KEY,
  REQUESTS_STORAGE_KEY,
  useKitchenData
} from '../KitchenDashboard/kitchenData'
import './MealManagement.css'

type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'
type MealStatus = 'Planned' | 'Preparing' | 'Ready' | 'Served'

type Meal = {
  id: number
  mealId: string
  name: string
  type: MealType
  date: string
  time: string
  description: string
  ingredients: string
  dietary: string
  allergies: string
  servings: number
  status: MealStatus
  published?: boolean
}

type Selection = {
  id: number
  resident: string
  date: string
  mealType: MealType
  mealName: string
  specialRequest: string
  allergy: string
  status: 'Pending' | 'Confirmed' | 'Served'
}

const MEAL_KEY = 'oldhome_meals'
const SELECTION_KEY = 'oldhome_meal_selections'

const now = new Date()
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

const initialMeals: Meal[] = [
  {
    id: 1,
    mealId: 'ML-001',
    name: 'Vegetable Khichuri & Egg',
    type: 'Breakfast',
    date: today,
    time: '08:00',
    description: 'Healthy vegetable khichuri served with boiled egg.',
    ingredients: 'Rice, lentils, vegetables, egg',
    dietary: 'Regular',
    allergies: 'Egg',
    servings: 35,
    status: 'Served'
  },
  {
    id: 2,
    mealId: 'ML-002',
    name: 'Rice, Fish & Vegetables',
    type: 'Lunch',
    date: today,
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
    date: today,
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
    date: today,
    time: '16:00',
    description: 'Fresh banana with plain yogurt.',
    ingredients: 'Banana, yogurt',
    dietary: 'Regular',
    allergies: 'Dairy',
    servings: 30,
    status: 'Preparing'
  }
]

const initialSelections: Selection[] = [
  {
    id: 1,
    resident: 'Abdul Karim',
    date: today,
    mealType: 'Lunch',
    mealName: 'Rice, Fish & Vegetables',
    specialRequest: 'Less spicy',
    allergy: 'None',
    status: 'Confirmed'
  },
  {
    id: 2,
    resident: 'Fatema Begum',
    date: today,
    mealType: 'Dinner',
    mealName: 'Chicken Soup & Soft Rice',
    specialRequest: 'Soft diet',
    allergy: 'Dairy',
    status: 'Pending'
  },
  {
    id: 3,
    resident: 'Mohammad Ali',
    date: today,
    mealType: 'Breakfast',
    mealName: 'Vegetable Khichuri & Egg',
    specialRequest: 'No extra salt',
    allergy: 'Egg',
    status: 'Served'
  }
]

const emptyMeal = {
  name: '',
  type: 'Breakfast' as MealType,
  date: today,
  time: '08:00',
  description: '',
  ingredients: '',
  dietary: 'Regular',
  allergies: 'None',
  servings: 1,
  status: 'Planned' as MealStatus
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

export default function MealManagement() {
  const [meals, setMeals] = useState<Meal[]>(
    () => readStorage(MEAL_KEY, initialMeals)
  )

  const [selections, setSelections] = useState<Selection[]>(
    () => readStorage(SELECTION_KEY, initialSelections)
  )

  const [tab, setTab] = useState<'menu' | 'selections' | 'inventory' | 'requests'>('menu')
  const [inventory] = useKitchenData(INVENTORY_STORAGE_KEY, initialInventory)
  const [stockRequests] = useKitchenData(REQUESTS_STORAGE_KEY, initialRequests)
  const [search, setSearch] = useState('')
  const [mealFilter, setMealFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Meal | null>(null)
  const [form, setForm] = useState({ ...emptyMeal })
  const [message, setMessage] = useState('')

  useEffect(() => {
    localStorage.setItem(MEAL_KEY, JSON.stringify(meals))
  }, [meals])

  useEffect(() => {
    localStorage.setItem(SELECTION_KEY, JSON.stringify(selections))
  }, [selections])

  const todayMeals = meals.filter(item => item.date === today)

  const served = todayMeals.filter(
    item => item.status === 'Served'
  ).length

  const preparing = todayMeals.filter(
    item => item.status === 'Preparing'
  ).length

  const pendingSelections = selections.filter(
    item => item.status === 'Pending'
  ).length

  const lowStockItems = inventory.filter(item => getStockStatus(item) === 'Low Stock').length
  const pendingStockRequests = stockRequests.filter(item => item.status === 'Pending').length

  function selectTab(nextTab: typeof tab) {
    setTab(nextTab)
    setSearch('')
    setMealFilter('All')
    setStatusFilter('All')
  }

  const filteredMeals = useMemo(() => {
    return meals.filter(item => {
      const text = [
        item.name,
        item.mealId,
        item.description,
        item.ingredients
      ].join(' ').toLowerCase()

      return (
        text.includes(search.toLowerCase()) &&
        (mealFilter === 'All' || item.type === mealFilter) &&
        (statusFilter === 'All' || item.status === statusFilter)
      )
    })
  }, [meals, search, mealFilter, statusFilter])

  const filteredSelections = useMemo(() => {
    return selections.filter(item => {
      const text = [
        item.resident,
        item.mealName,
        item.specialRequest,
        item.allergy
      ].join(' ').toLowerCase()

      return (
        text.includes(search.toLowerCase()) &&
        (mealFilter === 'All' || item.mealType === mealFilter) &&
        (statusFilter === 'All' || item.status === statusFilter)
      )
    })
  }, [selections, search, mealFilter, statusFilter])

  function notify(text: string) {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  function openAdd() {
    setEditingId(null)
    setForm({ ...emptyMeal })
    setShowForm(true)
  }

  function openEdit(item: Meal) {
    setEditingId(item.id)

    setForm({
      name: item.name,
      type: item.type,
      date: item.date,
      time: item.time,
      description: item.description,
      ingredients: item.ingredients,
      dietary: item.dietary,
      allergies: item.allergies,
      servings: item.servings,
      status: item.status
    })

    setViewing(null)
    setShowForm(true)
  }

  function saveMeal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!form.name.trim() || !form.date || form.servings < 1) {
      window.alert('Please enter the required meal information.')
      return
    }

    const existing = meals.find(item => item.id === editingId)

    const nextNumber = meals.reduce((max, item) => {
      const number = Number(item.mealId.replace('ML-', ''))
      return Number.isNaN(number) ? max : Math.max(max, number)
    }, 0) + 1

    const data: Meal = {
      id: editingId ?? Date.now(),
      mealId: existing?.mealId ??
        `ML-${String(nextNumber).padStart(3, '0')}`,
      ...form,
      published: existing?.published,
      name: form.name.trim(),
      description: form.description.trim(),
      ingredients: form.ingredients.trim()
    }

    if (editingId !== null) {
      setMeals(prev =>
        prev.map(item => item.id === editingId ? data : item)
      )
      notify('Meal menu updated successfully.')
    } else {
      setMeals(prev => [data, ...prev])
      notify('New meal added successfully.')
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyMeal })
  }

  function updateMealStatus(id: number, status: MealStatus) {
    setMeals(prev =>
      prev.map(item => item.id === id ? { ...item, status } : item)
    )

    setViewing(null)
    notify(`Meal status updated to ${status}.`)
  }

  function deleteMeal(id: number) {
    const item = meals.find(meal => meal.id === id)
    if (!item) return

    if (!window.confirm(`Delete ${item.name} from the menu?`)) return

    setMeals(prev => prev.filter(meal => meal.id !== id))
    setViewing(null)
    notify('Meal deleted successfully.')
  }

  function updateSelectionStatus(
    id: number,
    status: Selection['status']
  ) {
    setSelections(prev =>
      prev.map(item => item.id === id ? { ...item, status } : item)
    )

    notify(`Meal selection updated to ${status}.`)
  }

  function exportCSV() {
    const headers = tab === 'menu'
      ? [
          'Meal ID', 'Meal Name', 'Type', 'Date', 'Time',
          'Ingredients', 'Dietary', 'Allergies', 'Servings', 'Status'
        ]
      : [
          'Resident', 'Date', 'Meal Type', 'Meal Name',
          'Special Request', 'Allergy', 'Status'
        ]

    const rows = tab === 'menu'
      ? filteredMeals.map(item => [
          item.mealId,
          item.name,
          item.type,
          item.date,
          item.time,
          item.ingredients,
          item.dietary,
          item.allergies,
          item.servings,
          item.status
        ])
      : filteredSelections.map(item => [
          item.resident,
          item.date,
          item.mealType,
          item.mealName,
          item.specialRequest,
          item.allergy,
          item.status
        ])

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = tab === 'menu'
      ? 'old-home-meal-menu.csv'
      : 'old-home-meal-selections.csv'

    link.click()
    URL.revokeObjectURL(url)
  }

  function formatDate(value: string) {
    if (!value) return '—'

    return new Date(`${value}T00:00:00`).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' }
    )
  }

  return (
    <div className="meal-page">

      <div className="meal-heading">
        <div>
          <span className="meal-kicker">
            KITCHEN & NUTRITION SERVICES
          </span>
          <h2>Meal Management</h2>
          <p>
            Plan daily menus, manage resident meal choices and monitor kitchen activities.
          </p>
        </div>

        {tab === 'menu' && (
          <button className="meal-primary-button" onClick={openAdd}>
            <Plus size={17} />
            Add New Meal
          </button>
        )}
      </div>

      {message && (
        <div className="meal-success">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <section className="meal-stats-grid">
        <Summary
          icon={<Utensils />}
          label="Today's Meals"
          value={todayMeals.length}
          detail="Scheduled for today"
        />

        <Summary
          icon={<CheckCircle2 />}
          label="Meals Served"
          value={served}
          detail="Completed serving"
        />

        <Summary
          icon={<ChefHat />}
          label="Preparing"
          value={preparing}
          detail="Kitchen preparation"
        />

        <Summary
          icon={<ClipboardList />}
          label="Pending Selections"
          value={pendingSelections}
          detail="Resident meal requests"
        />
      </section>

      <section className="meal-stock-shortcuts" aria-label="Kitchen stock alerts">
        <button type="button" onClick={() => selectTab('inventory')}>
          <span><Package size={18} />Low Stock Items</span>
          <strong>{lowStockItems}</strong>
          <small>Open kitchen inventory</small>
        </button>
        <button type="button" onClick={() => selectTab('requests')}>
          <span><ShoppingBasket size={18} />Pending Stock Requests</span>
          <strong>{pendingStockRequests}</strong>
          <small>Review stock requests</small>
        </button>
      </section>

      <section className="meal-overview-panel">
        <div className="meal-overview-heading">
          <div>
            <h3>Today's Meal Schedule</h3>
            <p>Daily meal distribution overview</p>
          </div>
          <CalendarDays size={20} />
        </div>

        <div className="meal-schedule-grid">
          <ScheduleCard
            icon={<Coffee />}
            label="Breakfast"
            time="08:00 AM"
            count={todayMeals.filter(m => m.type === 'Breakfast').length}
          />

          <ScheduleCard
            icon={<Sun />}
            label="Lunch"
            time="01:00 PM"
            count={todayMeals.filter(m => m.type === 'Lunch').length}
          />

          <ScheduleCard
            icon={<Moon />}
            label="Dinner"
            time="07:00 PM"
            count={todayMeals.filter(m => m.type === 'Dinner').length}
          />

          <ScheduleCard
            icon={<Clock />}
            label="Snacks"
            time="04:00 PM"
            count={todayMeals.filter(m => m.type === 'Snacks').length}
          />
        </div>
      </section>

      <div className="meal-tabs">
        <button
          className={tab === 'menu' ? 'active' : ''}
          onClick={() => selectTab('menu')}
        >
          <Utensils size={17} />
          Meal Menu
          <span>{meals.length}</span>
        </button>

        <button
          className={tab === 'selections' ? 'active' : ''}
          onClick={() => selectTab('selections')}
        >
          <Users size={17} />
          Resident Meal Selection
          <span>{selections.length}</span>
        </button>

        <button
          className={tab === 'inventory' ? 'active' : ''}
          onClick={() => selectTab('inventory')}
        >
          <Package size={17} />
          Kitchen Inventory
          <span>{inventory.length}</span>
        </button>

        <button
          className={tab === 'requests' ? 'active' : ''}
          onClick={() => selectTab('requests')}
        >
          <ShoppingBasket size={17} />
          Stock Requests
          <span>{pendingStockRequests}</span>
        </button>
      </div>

      {tab === 'inventory' ? (
        <KitchenInventory admin />
      ) : tab === 'requests' ? (
        <KitchenStockRequests admin />
      ) : (
      <section className="meal-table-panel">
        <div className="meal-toolbar">
          <div>
            <h3>
              {tab === 'menu'
                ? 'Meal Menu Records'
                : 'Resident Meal Requests'}
            </h3>
            <p>
              {tab === 'menu'
                ? `${filteredMeals.length} meals found`
                : `${filteredSelections.length} selections found`}
            </p>
          </div>

          <div className="meal-toolbar-actions">
            <label className="meal-search">
              <Search size={16} />
              <input
                placeholder="Search meals or residents..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="meal-filter">
              <Filter size={15} />
              <select
                value={mealFilter}
                onChange={e => setMealFilter(e.target.value)}
              >
                <option value="All">All Meals</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snacks">Snacks</option>
              </select>
            </label>

            <label className="meal-filter">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                {tab === 'menu' ? (
                  <>
                    <option value="Planned">Planned</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Ready">Ready</option>
                    <option value="Served">Served</option>
                  </>
                ) : (
                  <>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Served">Served</option>
                  </>
                )}
              </select>
            </label>

            <button className="meal-export-button" onClick={exportCSV}>
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {tab === 'menu' ? (
          <div className="meal-table-wrap">
            <table className="meal-table">
              <thead>
                <tr>
                  <th>MEAL</th>
                  <th>TYPE</th>
                  <th>DATE & TIME</th>
                  <th>DIETARY</th>
                  <th>SERVINGS</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredMeals.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="meal-name-cell">
                        <div className="meal-avatar">
                          <Utensils size={17} />
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.mealId}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <MealTypeBadge type={item.type} />
                    </td>

                    <td>
                      <div className="meal-date-cell">
                        <strong>{formatDate(item.date)}</strong>
                        <span>{item.time}</span>
                      </div>
                    </td>

                    <td>{item.dietary}</td>
                    <td>{item.servings}</td>

                    <td>
                      <MealStatusBadge status={item.status} />
                    </td>

                    <td>
                      <div className="meal-actions">
                        <button
                          title="View"
                          onClick={() => setViewing(item)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEdit(item)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          className="meal-delete"
                          onClick={() => deleteMeal(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredMeals.length === 0 && (
              <Empty text="No meal records found." />
            )}
          </div>
        ) : (
          <div className="meal-table-wrap">
            <table className="meal-table">
              <thead>
                <tr>
                  <th>RESIDENT</th>
                  <th>MEAL</th>
                  <th>DATE</th>
                  <th>SPECIAL REQUEST</th>
                  <th>ALLERGY</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredSelections.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="meal-name-cell">
                        <div className="meal-avatar resident-meal-avatar">
                          {item.resident.charAt(0)}
                        </div>
                        <div>
                          <strong>{item.resident}</strong>
                          <span>Resident</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="meal-date-cell">
                        <strong>{item.mealName}</strong>
                        <span>{item.mealType}</span>
                      </div>
                    </td>

                    <td>{formatDate(item.date)}</td>
                    <td>{item.specialRequest || 'None'}</td>

                    <td>
                      {item.allergy !== 'None' ? (
                        <span className="meal-allergy">
                          <AlertCircle size={13} />
                          {item.allergy}
                        </span>
                      ) : 'None'}
                    </td>

                    <td>
                      <SelectionBadge status={item.status} />
                    </td>

                    <td>
                      <div className="meal-actions">
                        {item.status === 'Pending' && (
                          <button
                            title="Confirm"
                            onClick={() =>
                              updateSelectionStatus(item.id, 'Confirmed')
                            }
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}

                        {item.status === 'Confirmed' && (
                          <button
                            title="Mark served"
                            onClick={() =>
                              updateSelectionStatus(item.id, 'Served')
                            }
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredSelections.length === 0 && (
              <Empty text="No resident meal selections found." />
            )}
          </div>
        )}
      </section>
      )}

      {/* ADD / EDIT MEAL */}

      {showForm && (
        <div
          className="meal-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="meal-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="meal-modal-heading">
              <div>
                <span className="meal-kicker">KITCHEN MENU</span>
                <h3>
                  {editingId !== null ? 'Edit Meal' : 'Add New Meal'}
                </h3>
                <p>Enter meal preparation and serving details.</p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={saveMeal}>
              <div className="meal-form-grid">

                <label>
                  Meal Name *
                  <input
                    required
                    value={form.name}
                    onChange={e =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter meal name"
                  />
                </label>

                <label>
                  Meal Type *
                  <select
                    value={form.type}
                    onChange={e =>
                      setForm({
                        ...form,
                        type: e.target.value as MealType
                      })
                    }
                  >
                    <option>Breakfast</option>
                    <option>Lunch</option>
                    <option>Dinner</option>
                    <option>Snacks</option>
                  </select>
                </label>

                <label>
                  Meal Date *
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={e =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </label>

                <label>
                  Serving Time *
                  <input
                    required
                    type="time"
                    value={form.time}
                    onChange={e =>
                      setForm({ ...form, time: e.target.value })
                    }
                  />
                </label>

                <label>
                  Dietary Category
                  <select
                    value={form.dietary}
                    onChange={e =>
                      setForm({ ...form, dietary: e.target.value })
                    }
                  >
                    <option>Regular</option>
                    <option>Soft diet</option>
                    <option>Low salt</option>
                    <option>Diabetic diet</option>
                    <option>Low fat</option>
                    <option>Vegetarian</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Allergy Information
                  <input
                    value={form.allergies}
                    onChange={e =>
                      setForm({ ...form, allergies: e.target.value })
                    }
                    placeholder="e.g. Dairy, Fish, None"
                  />
                </label>

                <label>
                  Number of Servings *
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.servings}
                    onChange={e =>
                      setForm({
                        ...form,
                        servings: Number(e.target.value)
                      })
                    }
                  />
                </label>

                <label>
                  Preparation Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as MealStatus
                      })
                    }
                  >
                    <option>Planned</option>
                    <option>Preparing</option>
                    <option>Ready</option>
                    <option>Served</option>
                  </select>
                </label>

                <label className="meal-full-field">
                  Ingredients
                  <textarea
                    rows={2}
                    value={form.ingredients}
                    onChange={e =>
                      setForm({
                        ...form,
                        ingredients: e.target.value
                      })
                    }
                    placeholder="List meal ingredients..."
                  />
                </label>

                <label className="meal-full-field">
                  Meal Description
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={e =>
                      setForm({
                        ...form,
                        description: e.target.value
                      })
                    }
                    placeholder="Describe the meal..."
                  />
                </label>

              </div>

              <div className="meal-form-note">
                <HeartPulse size={17} />
                <span>
                  Check each resident's dietary restrictions and allergies
                  before meal preparation and serving.
                </span>
              </div>

              <div className="meal-modal-actions">
                <button
                  type="button"
                  className="meal-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="meal-save-button"
                >
                  <Plus size={16} />
                  {editingId !== null ? 'Save Changes' : 'Add Meal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MEAL DETAILS */}

      {viewing && (
        <div
          className="meal-modal-backdrop"
          onClick={() => setViewing(null)}
        >
          <div
            className="meal-modal meal-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="meal-modal-heading">
              <div>
                <span className="meal-kicker">MEAL INFORMATION</span>
                <h3>Meal Details</h3>
              </div>

              <button onClick={() => setViewing(null)}>
                <X />
              </button>
            </div>

            <div className="meal-profile-header">
              <div className="meal-profile-icon">
                <Utensils size={25} />
              </div>

              <div>
                <h2>{viewing.name}</h2>
                <span>{viewing.mealId}</span>
              </div>

              <MealStatusBadge status={viewing.status} />
            </div>

            <div className="meal-detail-grid">
              <Detail label="Meal Type" value={viewing.type} />
              <Detail label="Serving Date" value={formatDate(viewing.date)} />
              <Detail label="Serving Time" value={viewing.time} />
              <Detail label="Servings" value={String(viewing.servings)} />
              <Detail label="Dietary Category" value={viewing.dietary} />
              <Detail label="Allergies" value={viewing.allergies} />
            </div>

            <div className="meal-detail-description">
              <strong>Ingredients</strong>
              <p>{viewing.ingredients || 'Not specified'}</p>

              <strong>Description</strong>
              <p>{viewing.description || 'Not specified'}</p>
            </div>

            <div className="meal-modal-actions">
              <button
                className="meal-cancel-button"
                onClick={() => openEdit(viewing)}
              >
                <Pencil size={15} />
                Edit Meal
              </button>

              {viewing.status === 'Planned' && (
                <button
                  className="meal-save-button"
                  onClick={() =>
                    updateMealStatus(viewing.id, 'Preparing')
                  }
                >
                  <ChefHat size={16} />
                  Start Preparing
                </button>
              )}

              {viewing.status === 'Preparing' && (
                <button
                  className="meal-save-button"
                  onClick={() =>
                    updateMealStatus(viewing.id, 'Ready')
                  }
                >
                  <CheckCircle2 size={16} />
                  Mark Ready
                </button>
              )}

              {viewing.status === 'Ready' && (
                <button
                  className="meal-save-button"
                  onClick={() =>
                    updateMealStatus(viewing.id, 'Served')
                  }
                >
                  <CheckCircle2 size={16} />
                  Mark Served
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

/* REUSABLE COMPONENTS */

function Summary({
  icon,
  label,
  value,
  detail
}: {
  icon: ReactNode
  label: string
  value: number
  detail: string
}) {
  return (
    <div className="meal-stat-card">
      <div className="meal-stat-top">
        <span>{label}</span>
        {icon}
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function ScheduleCard({
  icon,
  label,
  time,
  count
}: {
  icon: ReactNode
  label: string
  time: string
  count: number
}) {
  return (
    <div className="meal-schedule-card">
      <div className="meal-schedule-icon">{icon}</div>
      <div>
        <strong>{label}</strong>
        <span>{time}</span>
      </div>
      <b>{count}</b>
    </div>
  )
}

function MealTypeBadge({ type }: { type: string }) {
  return (
    <span className={`meal-type-badge ${type.toLowerCase()}`}>
      {type}
    </span>
  )
}

function MealStatusBadge({ status }: { status: string }) {
  return (
    <span className={`meal-status-badge ${status.toLowerCase()}`}>
      {status}
    </span>
  )
}

function SelectionBadge({ status }: { status: string }) {
  return (
    <span className={`meal-status-badge ${status.toLowerCase()}`}>
      {status}
    </span>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <div className="meal-empty">
      <Utensils size={34} />
      <strong>{text}</strong>
      <span>Try changing your search or filter.</span>
    </div>
  )
}

function Detail({
  label,
  value
}: {
  label: string
  value: string
}) {
  return (
    <div className="meal-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
