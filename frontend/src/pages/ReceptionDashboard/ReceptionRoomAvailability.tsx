import { useMemo, useState } from 'react'
import { BedDouble, Download, Users } from 'lucide-react'

import { readRooms, type Room } from '../AdminDashboard/roomData'
import { exportCsv } from './exportCsv'
import './ReceptionRoomAvailability.css'

interface Props { query: string }

function roomAvailability(room: Room) {
  if (room.status === 'Maintenance') return 'Maintenance'
  return room.occupied >= room.capacity ? 'Full' : 'Available'
}

export default function ReceptionRoomAvailability({ query }: Props) {
  const [rooms] = useState(readRooms)
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')

  const filtered = useMemo(() => rooms.filter(room => {
    const text = `${room.roomNo} ${room.type} ${room.floor} ${room.description}`.toLowerCase()
    const state = roomAvailability(room)
    const statusMatch = statusFilter === 'All' ||
      (statusFilter === 'Occupied' ? room.occupied > 0 : statusFilter === 'Available' ? room.status !== 'Maintenance' && room.occupied < room.capacity : state === statusFilter)
    return text.includes(query.trim().toLowerCase()) &&
      statusMatch &&
      (typeFilter === 'All' || room.type === typeFilter)
  }), [rooms, query, statusFilter, typeFilter])

  const availableBeds = rooms
    .filter(room => room.status !== 'Maintenance')
    .reduce((sum, room) => sum + Math.max(room.capacity - room.occupied, 0), 0)
  const occupiedBeds = rooms.reduce((sum, room) => sum + room.occupied, 0)
  const availableCount = rooms.filter(room => room.status !== 'Maintenance' && room.occupied < room.capacity).length
  const occupiedCount = rooms.filter(room => room.occupied > 0).length

  const downloadCsv = () => exportCsv('old-home-room-availability', [
    'Room Number', 'Room Type', 'Floor', 'Capacity', 'Occupied Beds',
    'Available Beds', 'Availability Status', 'Description'
  ], filtered.map(room => [
    room.roomNo, room.type, room.floor, room.capacity, room.occupied,
    room.status === 'Maintenance' ? 0 : Math.max(room.capacity - room.occupied, 0),
    roomAvailability(room), room.description
  ]))

  return (
    <div className="reception-rooms-page">
      <div className="reception-page-heading"><div><span className="reception-kicker">FACILITY DESK</span><h2>Room Availability</h2><p>Check available and occupied rooms before confirming admission placement.</p></div></div>
      <section className="reception-room-stats">
        <article><span><BedDouble size={18} /></span><div><small>AVAILABLE ROOMS</small><strong>{availableCount}</strong><em>{availableBeds} beds available</em></div></article>
        <article><span><Users size={18} /></span><div><small>OCCUPIED ROOMS</small><strong>{occupiedCount}</strong><em>{occupiedBeds} beds occupied</em></div></article>
        <article><span><BedDouble size={18} /></span><div><small>TOTAL ROOMS</small><strong>{rooms.length}</strong><em>Across all floors</em></div></article>
      </section>
      <section className="reception-list-panel">
        <div className="reception-list-toolbar">
          <div><h3>Room list</h3><p>{filtered.length} rooms shown</p></div>
          <div className="reception-toolbar-actions">
            <label className="reception-filter"><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter room availability"><option value="All">All availability</option><option value="Available">Available</option><option value="Occupied">Occupied</option><option value="Full">Full</option><option value="Maintenance">Maintenance</option></select></label>
            <label className="reception-filter"><select value={typeFilter} onChange={event => setTypeFilter(event.target.value)} aria-label="Filter room type"><option value="All">All types</option><option value="Single">Single</option><option value="Shared">Shared</option></select></label>
            <button type="button" className="reception-export-button" onClick={downloadCsv}><Download size={15} />Export CSV</button>
          </div>
        </div>
        <div className="reception-table-wrap">
          <table className="reception-table reception-rooms-table">
            <thead><tr><th>ROOM</th><th>TYPE / FLOOR</th><th>CAPACITY</th><th>OCCUPIED</th><th>AVAILABLE BEDS</th><th>STATUS</th></tr></thead>
            <tbody>{filtered.map(room => {
              const availability = roomAvailability(room)
              const beds = room.status === 'Maintenance' ? 0 : Math.max(room.capacity - room.occupied, 0)
              return <tr key={room.id}>
                <td><strong>{room.roomNo}</strong><span>{room.description}</span></td>
                <td>{room.type}<span>{room.floor}</span></td>
                <td>{room.capacity} beds</td>
                <td>{room.occupied} beds</td>
                <td>{room.status === 'Maintenance' ? 'Unavailable' : `${beds} beds`}</td>
                <td><span className={`reception-status reception-room-status-${availability.toLowerCase()}`}>{availability}</span></td>
              </tr>
            })}</tbody>
          </table>
          {filtered.length === 0 && <div className="reception-empty">No rooms match your search or filters.</div>}
        </div>
      </section>
    </div>
  )
}
