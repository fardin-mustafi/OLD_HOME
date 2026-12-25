
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Search,
  Plus,
  BedDouble,
  Users,
  CheckCircle2,
  Pencil,
  Trash2,
  Eye,
  X,
  Download,
  Filter,
  DoorOpen,
  Building2
} from 'lucide-react'

import './RoomManagement.css'
import { readRooms, saveRooms, type Room } from './roomData'

const emptyForm = {
  roomNo: '',
  type: 'Single',
  floor: '1st Floor',
  capacity: '1',
  occupied: '0',
  status: 'Available' as Room['status'],
  description: ''
}

export default function RoomManagement() {
  const [rooms, setRooms] = useState<Room[]>(readRooms)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Room | null>(null)
  const [form, setForm] = useState({ ...emptyForm })

  useEffect(() => {
    saveRooms(rooms)
  }, [rooms])

  const totalCapacity = rooms.reduce(
    (sum, room) => sum + room.capacity, 0
  )

  const occupiedBeds = rooms.reduce(
    (sum, room) => sum + room.occupied, 0
  )

  const availableBeds = rooms
    .filter(room => room.status !== 'Maintenance')
    .reduce(
      (sum, room) => sum + room.capacity - room.occupied, 0
    )

  const maintenanceCount = rooms.filter(
    room => room.status === 'Maintenance'
  ).length

  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      const matchesSearch =
        `${room.roomNo} ${room.type} ${room.floor}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || room.status === statusFilter

      const matchesType =
        typeFilter === 'All' || room.type === typeFilter

      return matchesSearch && matchesStatus && matchesType
    })
  }, [rooms, search, statusFilter, typeFilter])

  function openAddForm() {
    setEditingId(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  function openEditForm(room: Room) {
    setEditingId(room.id)

    setForm({
      roomNo: room.roomNo,
      type: room.type,
      floor: room.floor,
      capacity: String(room.capacity),
      occupied: String(room.occupied),
      status: room.status,
      description: room.description
    })

    setShowForm(true)
  }

  function saveRoom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const capacity = Number(form.capacity)
    const occupied = Number(form.occupied)

    if (
      !Number.isInteger(capacity) ||
      !Number.isInteger(occupied) ||
      capacity < 1 ||
      occupied < 0 ||
      occupied > capacity
    ) {
      window.alert('Please enter a valid bed capacity and occupied bed count.')
      return
    }

    const roomNumber = form.roomNo.trim()

    if (!roomNumber) {
      window.alert('Please enter a room number.')
      return
    }

    const duplicate = rooms.some(room =>
      room.roomNo.toLowerCase() === roomNumber.toLowerCase() &&
      room.id !== editingId
    )

    if (duplicate) {
      window.alert('This room number already exists.')
      return
    }

    const status: Room['status'] =
      form.status === 'Maintenance'
        ? 'Maintenance'
        : occupied >= capacity
          ? 'Full'
          : 'Available'

    const roomData: Room = {
      ...form,
      id: editingId ?? Date.now(),
      roomNo: roomNumber,
      capacity,
      occupied,
      status
    }

    if (editingId !== null) {
      setRooms(prev =>
        prev.map(room =>
          room.id === editingId ? roomData : room
        )
      )
    } else {
      setRooms(prev => [roomData, ...prev])
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  function deleteRoom(id: number) {
    const room = rooms.find(item => item.id === id)

    if (!room) return

    if (room.occupied > 0) {
      window.alert(
        'This room has residents. Reallocate residents before deleting it.'
      )
      return
    }

    if (window.confirm(`Delete room ${room.roomNo}?`)) {
      setRooms(prev => prev.filter(item => item.id !== id))
    }
  }

  function exportCSV() {
    const headers = [
      'Room Number',
      'Type',
      'Floor',
      'Capacity',
      'Occupied Beds',
      'Available Beds',
      'Status'
    ]

    const rows = filteredRooms.map(room => [
      room.roomNo,
      room.type,
      room.floor,
      room.capacity,
      room.occupied,
      room.status === 'Maintenance'
        ? 0
        : room.capacity - room.occupied,
      room.status
    ])

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'old-home-rooms.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="rooms-page">

      {/* PAGE HEADER */}
      <div className="rooms-heading">
        <div>
          <span className="rooms-kicker">FACILITY MANAGEMENT</span>
          <h2>Room Management</h2>
          <p>
            Manage room capacity, availability and resident accommodation.
          </p>
        </div>

        <button
          className="room-primary-button"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add New Room
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="room-stats-grid">

        <div className="room-stat-card">
          <div className="room-stat-top">
            <span>Total Rooms</span>
            <Building2 />
          </div>
          <strong>{rooms.length}</strong>
          <small>Registered rooms</small>
        </div>

        <div className="room-stat-card">
          <div className="room-stat-top">
            <span>Total Bed Capacity</span>
            <BedDouble />
          </div>
          <strong>{totalCapacity}</strong>
          <small>Total bed capacity</small>
        </div>

        <div className="room-stat-card">
          <div className="room-stat-top">
            <span>Occupied Beds</span>
            <Users />
          </div>
          <strong>{occupiedBeds}</strong>
          <small>Currently occupied</small>
        </div>

        <div className="room-stat-card">
          <div className="room-stat-top">
            <span>Available Beds</span>
            <CheckCircle2 />
          </div>
          <strong>{availableBeds}</strong>
          <small>{maintenanceCount} rooms under maintenance</small>
        </div>

      </div>

      {/* OCCUPANCY */}
      <div className="room-occupancy-panel">

        <div className="room-occupancy-heading">
          <div>
            <h3>Overall Occupancy</h3>
            <p>Current bed utilization across all rooms</p>
          </div>

          <strong>
            {totalCapacity > 0
              ? Math.round((occupiedBeds / totalCapacity) * 100)
              : 0}%
          </strong>
        </div>

        <div className="room-occupancy-track">
          <span
            style={{
              width: `${totalCapacity > 0
                ? (occupiedBeds / totalCapacity) * 100
                : 0}%`
            }}
          />
        </div>

        <div className="room-occupancy-legend">
          <span>
            <i className="occupied-dot" />
            Occupied: {occupiedBeds}
          </span>
          <span>
            <i className="available-dot" />
            Available: {availableBeds}
          </span>
        </div>

      </div>

      {/* ROOM LIST */}
      <div className="room-table-panel">

        <div className="room-toolbar">
          <div>
            <h3>All Rooms</h3>
            <p>{filteredRooms.length} room records found</p>
          </div>

          <div className="room-toolbar-actions">

            <label className="room-search">
              <Search size={17} />
              <input
                placeholder="Search room number..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="room-filter">
              <Filter size={16} />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Available">Available</option>
                <option value="Full">Full</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </label>

            <label className="room-filter">
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Single">Single</option>
                <option value="Shared">Shared</option>
              </select>
            </label>

            <button
              className="room-export-button"
              onClick={exportCSV}
            >
              <Download size={16} />
              Export
            </button>

          </div>
        </div>

        <div className="room-table-wrap">
          <table className="room-table">

            <thead>
              <tr>
                <th>ROOM NO.</th>
                <th>ROOM TYPE</th>
                <th>FLOOR</th>
                <th>BED CAPACITY</th>
                <th>OCCUPIED</th>
                <th>AVAILABLE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredRooms.map(room => (
                <tr key={room.id}>

                  <td>
                    <strong className="room-number">
                      {room.roomNo}
                    </strong>
                  </td>

                  <td>{room.type}</td>
                  <td>{room.floor}</td>
                  <td>{room.capacity} beds</td>
                  <td>{room.occupied} beds</td>

                  <td>
                    {room.status === 'Maintenance'
                      ? '—'
                      : `${room.capacity - room.occupied} beds`}
                  </td>

                  <td>
                    <span
                      className={`room-status ${room.status.toLowerCase()}`}
                    >
                      {room.status}
                    </span>
                  </td>

                  <td>
                    <div className="room-row-actions">

                      <button
                        title="View room"
                        onClick={() => setViewing(room)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit room"
                        onClick={() => openEditForm(room)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete room"
                        className="room-delete"
                        onClick={() => deleteRoom(room.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {filteredRooms.length === 0 && (
            <div className="room-empty">
              <DoorOpen size={35} />
              <strong>No rooms found</strong>
              <span>Try changing your search or filter.</span>
            </div>
          )}

        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="room-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="room-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="room-modal-heading">
              <div>
                <span className="rooms-kicker">ROOM INFORMATION</span>
                <h3>
                  {editingId !== null ? 'Edit Room' : 'Add New Room'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveRoom}>

              <div className="room-form-grid">

                <label>
                  Room Number *
                  <input
                    required
                    value={form.roomNo}
                    onChange={e =>
                      setForm({ ...form, roomNo: e.target.value })
                    }
                    placeholder="e.g. A-101"
                  />
                </label>

                <label>
                  Room Type *
                  <select
                    value={form.type}
                    onChange={e =>
                      setForm({ ...form, type: e.target.value })
                    }
                  >
                    <option>Single</option>
                    <option>Shared</option>
                  </select>
                </label>

                <label>
                  Floor
                  <select
                    value={form.floor}
                    onChange={e =>
                      setForm({ ...form, floor: e.target.value })
                    }
                  >
                    <option>Ground Floor</option>
                    <option>1st Floor</option>
                    <option>2nd Floor</option>
                    <option>3rd Floor</option>
                    <option>4th Floor</option>
                  </select>
                </label>

                <label>
                  Bed Capacity *
                  <input
                    required
                    type="number"
                    min="1"
                    max="20"
                    value={form.capacity}
                    onChange={e =>
                      setForm({ ...form, capacity: e.target.value })
                    }
                  />
                </label>

                <label>
                  Occupied Beds *
                  <input
                    required
                    type="number"
                    min="0"
                    max="20"
                    value={form.occupied}
                    onChange={e =>
                      setForm({ ...form, occupied: e.target.value })
                    }
                  />
                </label>

                <label>
                  Room Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({
                        ...form,
                        status: e.target.value as Room['status']
                      })
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Full">Full</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </label>

                <label className="room-full-field">
                  Description
                  <textarea
                    value={form.description}
                    onChange={e =>
                      setForm({
                        ...form,
                        description: e.target.value
                      })
                    }
                    placeholder="Enter room details..."
                    rows={3}
                  />
                </label>

              </div>

              <div className="room-modal-actions">

                <button
                  type="button"
                  className="room-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="room-primary-button"
                >
                  <Plus size={16} />
                  {editingId !== null ? 'Save Changes' : 'Add Room'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* ROOM DETAILS */}
      {viewing && (
        <div
          className="room-modal-backdrop"
          onClick={() => setViewing(null)}
        >
          <div
            className="room-modal room-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="room-modal-heading">
              <div>
                <span className="rooms-kicker">ROOM DETAILS</span>
                <h3>{viewing.roomNo}</h3>
              </div>

              <button
                type="button"
                onClick={() => setViewing(null)}
              >
                <X />
              </button>
            </div>

            <div className="room-detail-grid">
              <Detail label="Room Number" value={viewing.roomNo} />
              <Detail label="Room Type" value={viewing.type} />
              <Detail label="Floor" value={viewing.floor} />
              <Detail
                label="Bed Capacity"
                value={`${viewing.capacity} beds`}
              />
              <Detail
                label="Occupied Beds"
                value={`${viewing.occupied} beds`}
              />
              <Detail
                label="Available Beds"
                value={
                  viewing.status === 'Maintenance'
                    ? 'Unavailable'
                    : `${viewing.capacity - viewing.occupied} beds`
                }
              />
              <Detail label="Status" value={viewing.status} />
              <Detail
                label="Description"
                value={viewing.description || 'No description'}
              />
            </div>

            <button
              className="room-primary-button room-detail-close"
              onClick={() => setViewing(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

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
    <div className="room-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
