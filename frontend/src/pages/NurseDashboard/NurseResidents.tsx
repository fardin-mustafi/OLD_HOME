
import { useMemo, useState } from 'react'
import {
  Search,
  Users,
  UserRound,
  Activity,
  Eye,
  X,
  Filter,
  BedDouble,
  Phone,
  CalendarDays,
  Droplets,
  MapPin,
  HeartPulse
} from 'lucide-react'

import './NurseResidents.css'

interface Resident {
  id: number
  name: string
  age: number
  gender: string
  room: string
  phone: string
  admissionDate: string
  status: 'Active' | 'Discharged'
  bloodGroup: string
  condition: 'Stable' | 'Monitoring' | 'Critical'
  address: string
}

const initialResidents: Resident[] = [
  {
    id: 1,
    name: 'Abdul Karim',
    age: 74,
    gender: 'Male',
    room: 'A-101',
    phone: '01712345678',
    admissionDate: '2026-01-12',
    status: 'Active',
    bloodGroup: 'B+',
    condition: 'Stable',
    address: 'Dhaka, Bangladesh'
  },
  {
    id: 2,
    name: 'Fatema Begum',
    age: 68,
    gender: 'Female',
    room: 'A-102',
    phone: '01812345678',
    admissionDate: '2026-02-05',
    status: 'Active',
    bloodGroup: 'A+',
    condition: 'Stable',
    address: 'Chittagong, Bangladesh'
  },
  {
    id: 3,
    name: 'Mohammad Ali',
    age: 81,
    gender: 'Male',
    room: 'B-204',
    phone: '01912345678',
    admissionDate: '2026-03-10',
    status: 'Active',
    bloodGroup: 'O+',
    condition: 'Monitoring',
    address: 'Sylhet, Bangladesh'
  },
  {
    id: 4,
    name: 'Ayesha Khatun',
    age: 72,
    gender: 'Female',
    room: 'C-301',
    phone: '01612345678',
    admissionDate: '2026-04-18',
    status: 'Active',
    bloodGroup: 'AB+',
    condition: 'Stable',
    address: 'Rajshahi, Bangladesh'
  },
  {
    id: 5,
    name: 'Abdur Rahman',
    age: 77,
    gender: 'Male',
    room: 'B-205',
    phone: '01512345678',
    admissionDate: '2026-05-21',
    status: 'Discharged',
    bloodGroup: 'B-',
    condition: 'Stable',
    address: 'Khulna, Bangladesh'
  }
]

export default function NurseResidents() {
  const [residents] = useState<Resident[]>(initialResidents)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [conditionFilter, setConditionFilter] = useState('All')
  const [viewing, setViewing] = useState<Resident | null>(null)

  const activeResidents = residents.filter(
    resident => resident.status === 'Active'
  )

  const stableCount = activeResidents.filter(
    resident => resident.condition === 'Stable'
  ).length

  const monitoringCount = activeResidents.filter(
    resident => resident.condition === 'Monitoring'
  ).length

  const filteredResidents = useMemo(() => {
    const query = search.toLowerCase().trim()

    return residents.filter(resident => {
      const matchesSearch = [
        resident.name,
        resident.room,
        resident.phone,
        resident.bloodGroup
      ].some(value => value.toLowerCase().includes(query))

      const matchesStatus =
        statusFilter === 'All' ||
        resident.status === statusFilter

      const matchesCondition =
        conditionFilter === 'All' ||
        resident.condition === conditionFilter

      return matchesSearch && matchesStatus && matchesCondition
    })
  }, [residents, search, statusFilter, conditionFilter])

  const formatDate = (date: string) => {
    if (!date) return 'Not available'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="nurse-residents-page">

      {/* PAGE HEADING */}

      <div className="nr-heading">
        <div>
          <span className="nr-kicker">
            NURSING CARE MANAGEMENT
          </span>

          <h1>My Residents</h1>

          <p>
            View and monitor the residents assigned to your care.
          </p>
        </div>

        <div className="nr-heading-icon">
          <Users size={27} />
        </div>
      </div>

      {/* STATISTICS */}

      <div className="nr-stats-grid">

        <div className="nr-stat-card">
          <div className="nr-stat-icon">
            <Users size={22} />
          </div>

          <div>
            <span>Total Residents</span>
            <strong>{residents.length}</strong>
            <small>All assigned records</small>
          </div>
        </div>

        <div className="nr-stat-card">
          <div className="nr-stat-icon">
            <UserRound size={22} />
          </div>

          <div>
            <span>Active Residents</span>
            <strong>{activeResidents.length}</strong>
            <small>Currently under care</small>
          </div>
        </div>

        <div className="nr-stat-card">
          <div className="nr-stat-icon stable-icon">
            <HeartPulse size={22} />
          </div>

          <div>
            <span>Stable</span>
            <strong>{stableCount}</strong>
            <small>Health condition stable</small>
          </div>
        </div>

        <div className="nr-stat-card">
          <div className="nr-stat-icon monitoring-icon">
            <Activity size={22} />
          </div>

          <div>
            <span>Under Monitoring</span>
            <strong>{monitoringCount}</strong>
            <small>Requires regular observation</small>
          </div>
        </div>

      </div>

      {/* RESIDENTS TABLE */}

      <section className="nr-table-panel">

        <div className="nr-toolbar">

          <div>
            <h2>Resident Directory</h2>
            <p>
              {filteredResidents.length} resident records found
            </p>
          </div>

          <div className="nr-filters">

            <label className="nr-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search name, room or phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <label className="nr-filter">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                aria-label="Filter by admission status"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Discharged">Discharged</option>
              </select>
            </label>

            <label className="nr-filter">
              <Activity size={16} />

              <select
                value={conditionFilter}
                onChange={e => setConditionFilter(e.target.value)}
                aria-label="Filter by health condition"
              >
                <option value="All">All Conditions</option>
                <option value="Stable">Stable</option>
                <option value="Monitoring">Monitoring</option>
                <option value="Critical">Critical</option>
              </select>
            </label>

          </div>

        </div>

        {/* TABLE */}

        <div className="nr-table-wrap">

          <table className="nr-table">

            <thead>
              <tr>
                <th>RESIDENT</th>
                <th>ROOM</th>
                <th>AGE / GENDER</th>
                <th>BLOOD GROUP</th>
                <th>HEALTH CONDITION</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredResidents.map(resident => (
                <tr key={resident.id}>

                  <td>
                    <div className="nr-person">

                      <div className="nr-avatar">
                        {resident.name.charAt(0)}
                      </div>

                      <div>
                        <strong>{resident.name}</strong>
                        <span>
                          RES-{String(resident.id).padStart(4, '0')}
                        </span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <span className="nr-room">
                      <BedDouble size={14} />
                      {resident.room}
                    </span>
                  </td>

                  <td>
                    {resident.age} yrs / {resident.gender}
                  </td>

                  <td>
                    <span className="nr-blood">
                      <Droplets size={13} />
                      {resident.bloodGroup}
                    </span>
                  </td>

                  <td>
                    <span className={`nr-condition ${resident.condition.toLowerCase()}`}>
                      {resident.condition}
                    </span>
                  </td>

                  <td>
                    <span className={`nr-status ${resident.status.toLowerCase()}`}>
                      {resident.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="nr-view-button"
                      onClick={() => setViewing(resident)}
                      title="View resident details"
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredResidents.length === 0 && (
            <div className="nr-empty">
              <Users size={36} />
              <strong>No residents found</strong>
              <span>Try changing your search or filters.</span>
            </div>
          )}

        </div>

      </section>

      {/* RESIDENT PROFILE MODAL */}

      {viewing && (
        <div
          className="nr-modal-backdrop"
          onClick={() => setViewing(null)}
        >

          <div
            className="nr-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="nr-modal-heading">

              <div>
                <span className="nr-kicker">RESIDENT PROFILE</span>
                <h2>Resident Details</h2>
              </div>

              <button
                onClick={() => setViewing(null)}
                aria-label="Close resident details"
              >
                <X size={20} />
              </button>

            </div>

            <div className="nr-profile-header">

              <div className="nr-profile-avatar">
                {viewing.name.charAt(0)}
              </div>

              <div>
                <h3>{viewing.name}</h3>
                <span>
                  RES-{String(viewing.id).padStart(4, '0')}
                </span>
              </div>

            </div>

            <div className="nr-profile-grid">

              <ProfileDetail
                icon={<UserRound size={17} />}
                label="Age / Gender"
                value={`${viewing.age} years / ${viewing.gender}`}
              />

              <ProfileDetail
                icon={<BedDouble size={17} />}
                label="Room Number"
                value={viewing.room}
              />

              <ProfileDetail
                icon={<Phone size={17} />}
                label="Phone Number"
                value={viewing.phone}
              />

              <ProfileDetail
                icon={<Droplets size={17} />}
                label="Blood Group"
                value={viewing.bloodGroup}
              />

              <ProfileDetail
                icon={<CalendarDays size={17} />}
                label="Admission Date"
                value={formatDate(viewing.admissionDate)}
              />

              <ProfileDetail
                icon={<Activity size={17} />}
                label="Health Condition"
                value={viewing.condition}
              />

              <ProfileDetail
                icon={<HeartPulse size={17} />}
                label="Admission Status"
                value={viewing.status}
              />

              <ProfileDetail
                icon={<MapPin size={17} />}
                label="Address"
                value={viewing.address}
              />

            </div>

            <div className="nr-modal-footer">
              <button
                onClick={() => setViewing(null)}
              >
                Close Profile
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  )
}

function ProfileDetail({
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="nr-profile-detail">

      <span className="nr-detail-icon">
        {icon}
      </span>

      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>

    </div>
  )
}
