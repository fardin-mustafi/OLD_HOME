
import { useState } from 'react'
import type { ReactNode } from 'react'
import './AdminDashboard.css'
import {
  LayoutDashboard,
  Users,
  BedDouble,
  Stethoscope,
  Pill,
  UserCog,
  CalendarDays,
  Utensils,
  Siren,
  FileText,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  Activity,
  Clock,
  HeartPulse,
  CheckCircle2,
  ChevronDown,
  LogOut,
  ClipboardList,
  UserRound
} from 'lucide-react'

import Residents from './Residents'
import RoomManagement from './RoomManagement'
import MedicalRecords from './MedicalRecords'
import MedicineReminders from './MedicineReminders'
import StaffManagement from './StaffManagement'
import VisitorManagement from './VisitorManagement'
import MealManagement from './MealManagement'
import EmergencyAlerts from './EmergencyAlerts'
import AdmissionManagement from './AdmissionManagement'
import Reports from './Reports'
import SettingsPage from './Settings'

const menu = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Residents', icon: Users },
  { name: 'Room Management', icon: BedDouble },
  { name: 'Medical Records', icon: Stethoscope },
  { name: 'Medicine Reminders', icon: Pill },
  { name: 'Staff Management', icon: UserCog },
  { name: 'Visitor Management', icon: CalendarDays },
  { name: 'Meal Management', icon: Utensils },
  { name: 'Emergency Alerts', icon: Siren },
  { name: 'Admission Management', icon: ClipboardList },
  { name: 'Reports', icon: FileText },
  { name: 'Settings', icon: Settings }
]

const dashboardResidents = [
  {
    name: 'Abdul Karim',
    id: 'RES-001',
    room: 'A-101',
    age: 74,
    status: 'Stable'
  },
  {
    name: 'Fatema Begum',
    id: 'RES-002',
    room: 'A-102',
    age: 68,
    status: 'Stable'
  },
  {
    name: 'Mohammad Ali',
    id: 'RES-003',
    room: 'B-204',
    age: 81,
    status: 'Monitoring'
  },
  {
    name: 'Ayesha Khatun',
    id: 'RES-004',
    room: 'C-301',
    age: 72,
    status: 'Stable'
  }
]

export default function AdminDashboard() {
  const [active, setActive] = useState('Dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [query, setQuery] = useState('')

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setMobileMenu(open => !open)
      return
    }
    setSidebarCollapsed(collapsed => !collapsed)
  }

  const filteredResidents = dashboardResidents.filter(r =>
    `${r.name} ${r.id} ${r.room}`
      .toLowerCase()
      .includes(query.toLowerCase())
  )

  return (
    <div className="admin-shell">

      {mobileMenu && (
        <div
          className="admin-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`admin-sidebar ${sidebarCollapsed ? 'admin-sidebar-collapsed' : ''} ${mobileMenu ? 'sidebar-open' : ''}`}
      >

        <div className="admin-brand">

          <div className="admin-brand-icon">
            <HeartPulse size={25} />
          </div>

          <div>
            <strong>OLD HOME</strong>
            <span>CARE MANAGEMENT</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X />
          </button>

        </div>

        <div className="sidebar-section-label">
          MAIN MENU
        </div>

        <nav className="admin-menu">

          {menu.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                aria-label={item.name}
                title={item.name}
                className={`admin-menu-item ${
                  active === item.name ? 'active' : ''
                }`}
                onClick={() => {
                  setActive(item.name)
                  setMobileMenu(false)
                  setQuery('')
                }}
              >
                <Icon size={18} />

                <span>{item.name}</span>

                {item.name === 'Emergency Alerts' && (
                  <i className="menu-alert-dot" />
                )}

              </button>
            )
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-help">
            <HeartPulse size={20} />
            <strong>Care with dignity</strong>
            <span>Every resident matters.</span>
          </div>

          <button
            className="admin-menu-item logout-item"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => {
              window.location.href = '/login'
            }}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>

          <div className="admin-user">

            <div className="user-avatar">
              AD
            </div>

            <div>
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>

            <ChevronDown size={15} />

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className={`admin-main ${sidebarCollapsed ? 'admin-main-collapsed' : ''}`}>

        {/* TOP HEADER */}

        <header className="admin-topbar">

          <div className="topbar-left">

            <button
              type="button"
              className="mobile-menu-button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              title={window.innerWidth <= 900 ? 'Open navigation' : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={window.innerWidth <= 900 ? mobileMenu : !sidebarCollapsed}
            >
              <Menu />
            </button>

            <div>
              <span className="breadcrumb">
                OLD HOME / ADMIN
              </span>

              <h1>{active}</h1>
            </div>

          </div>

          <div className="topbar-actions">

            <label className="admin-search">
              <Search size={17} />

              <input
                placeholder={
                  active === 'Dashboard'
                    ? 'Search residents...'
                    : `Search ${active.toLowerCase()}...`
                }
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </label>

            <button
              className="notification-button"
              title="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="topbar-date">
              <span>Today</span>

              <strong>
                {new Date().toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                })}
              </strong>
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <div className="admin-content">

          {/* DASHBOARD */}

          {active === 'Dashboard' ? (

            <>

              <div className="welcome-row">

                <div>
                  <span className="welcome-kicker">
                    CARE MANAGEMENT OVERVIEW
                  </span>

                  <h2>
                    Good day, Administrator <span>✦</span>
                  </h2>

                  <p>
                    Here is what is happening at your care home today.
                  </p>
                </div>

                <button
                  className="admin-primary-button"
                  onClick={() => setActive('Residents')}
                >
                  <Plus size={17} />
                  Add Resident
                </button>

              </div>

              {/* STATISTICS */}

              <section className="stats-grid">

                <Stat
                  icon={<Users />}
                  label="Total Residents"
                  value="128"
                  detail="4 new this month"
                  trend="+8.2%"
                />

                <Stat
                  icon={<BedDouble />}
                  label="Available Rooms"
                  value="24"
                  detail="Out of 152 rooms"
                  trend="15.8%"
                />

                <Stat
                  icon={<UserCog />}
                  label="Active Staff"
                  value="36"
                  detail="Across all departments"
                  trend="On duty"
                />

                <Stat
                  icon={<HeartPulse />}
                  label="Care Activities"
                  value="94"
                  detail="Completed today"
                  trend="76%"
                />

              </section>

              {/* MIDDLE SECTION */}

              <section className="admin-middle-grid">

                <div className="admin-panel occupancy-panel">

                  <div className="panel-heading">

                    <div>
                      <h3>Room Occupancy</h3>
                      <p>Current room allocation overview</p>
                    </div>

                    <button
                      className="panel-more"
                      onClick={() => setActive('Room Management')}
                    >
                      View details
                      <ArrowUpRight size={15} />
                    </button>

                  </div>

                  <div className="occupancy-body">

                    <div className="occupancy-ring">
                      <div>
                        <strong>84%</strong>
                        <span>Occupied</span>
                      </div>
                    </div>

                    <div className="occupancy-legend">

                      <Legend
                        color="#39775e"
                        label="Occupied"
                        value="128"
                      />

                      <Legend
                        color="#d8e8df"
                        label="Available"
                        value="24"
                      />

                      <Legend
                        color="#e5b96c"
                        label="Maintenance"
                        value="5"
                      />

                    </div>

                  </div>

                </div>

                <div className="admin-panel care-panel">

                  <div className="panel-heading">

                    <div>
                      <h3>Today's Care Overview</h3>
                      <p>Daily care activity progress</p>
                    </div>

                    <Activity size={20} />

                  </div>

                  <CareProgress
                    label="Medicine rounds"
                    value={82}
                  />

                  <CareProgress
                    label="Health checkups"
                    value={68}
                  />

                  <CareProgress
                    label="Meal distribution"
                    value={94}
                  />

                  <CareProgress
                    label="Daily activities"
                    value={76}
                  />

                </div>

              </section>

              {/* RECENT RESIDENTS AND ACTIVITIES */}

              <section className="admin-bottom-grid">

                <div className="admin-panel resident-panel">

                  <div className="panel-heading">

                    <div>
                      <h3>Recent Residents</h3>
                      <p>Latest resident information</p>
                    </div>

                    <button
                      className="panel-more"
                      onClick={() => setActive('Residents')}
                    >
                      View all
                      <ArrowUpRight size={15} />
                    </button>

                  </div>

                  <div className="resident-table-wrap">

                    <table className="resident-table">

                      <thead>
                        <tr>
                          <th>RESIDENT</th>
                          <th>ROOM</th>
                          <th>AGE</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>

                      <tbody>

                        {filteredResidents.map(r => (

                          <tr key={r.id}>

                            <td>

                              <div className="resident-name">

                                <div className="resident-avatar">
                                  {r.name.charAt(0)}
                                </div>

                                <div>
                                  <strong>{r.name}</strong>
                                  <span>{r.id}</span>
                                </div>

                              </div>

                            </td>

                            <td>{r.room}</td>

                            <td>{r.age} yrs</td>

                            <td>
                              <span
                                className={`status-pill ${
                                  r.status === 'Stable'
                                    ? 'stable'
                                    : 'monitoring'
                                }`}
                              >
                                {r.status}
                              </span>
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                    {filteredResidents.length === 0 && (
                      <p className="empty-search">
                        No residents found.
                      </p>
                    )}

                  </div>

                </div>

                <div className="admin-panel activity-panel">

                  <div className="panel-heading">

                    <div>
                      <h3>Recent Activities</h3>
                      <p>Latest updates from your home</p>
                    </div>

                    <Clock size={19} />

                  </div>

                  <ActivityItem
                    icon={<UserRound />}
                    title="New resident registered"
                    detail="Abdul Karim · Room A-101"
                    time="09:30 AM"
                  />

                  <ActivityItem
                    icon={<Pill />}
                    title="Medicine schedule updated"
                    detail="Fatema Begum"
                    time="10:15 AM"
                  />

                  <ActivityItem
                    icon={<Utensils />}
                    title="Lunch preparation completed"
                    detail="Kitchen Department"
                    time="11:45 AM"
                  />

                  <ActivityItem
                    icon={<CheckCircle2 />}
                    title="Health checkup completed"
                    detail="Mohammad Ali"
                    time="12:20 PM"
                  />

                </div>

              </section>

              {/* APPROVALS AND EMERGENCY */}

              <section className="admin-bottom-grid extra-grid">

                <div className="admin-panel approval-panel">

                  <div className="panel-heading">

                    <div>
                      <h3>Family Registration Requests</h3>
                      <p>Requests waiting for admin review</p>
                    </div>

                    <span className="pending-count">
                      03 Pending
                    </span>

                  </div>

                  <div className="approval-row">

                    <div className="resident-avatar">R</div>

                    <div className="approval-info">
                      <strong>Rahim Ahmed</strong>
                      <span>For resident: Abdul Karim</span>
                    </div>

                    <span className="status-pill monitoring">
                      Pending
                    </span>

                  </div>

                  <div className="approval-row">

                    <div className="resident-avatar">S</div>

                    <div className="approval-info">
                      <strong>Salma Begum</strong>
                      <span>For resident: Fatema Begum</span>
                    </div>

                    <span className="status-pill monitoring">
                      Pending
                    </span>

                  </div>

                  <button
                    className="approval-link"
                    onClick={() => setActive('Visitor Management')}
                  >
                    Review all requests
                    <ArrowUpRight size={15} />
                  </button>

                </div>

                <div className="admin-panel emergency-panel">

                  <div className="panel-heading">

                    <div>
                      <h3>Emergency Alerts</h3>
                      <p>Attention required</p>
                    </div>

                    <Siren color="#c46a54" size={21} />

                  </div>

                  <div className="emergency-alert">

                    <span className="emergency-dot" />

                    <div>
                      <strong>Routine follow-up required</strong>
                      <span>
                        Resident: Mohammad Ali · 20 minutes ago
                      </span>
                    </div>

                  </div>

                  <button
                    className="approval-link"
                    onClick={() => setActive('Emergency Alerts')}
                  >
                    View emergency centre
                    <ArrowUpRight size={15} />
                  </button>

                </div>

              </section>

            </>

          ) : active === 'Residents' ? (

            <Residents />

          ) : active === 'Room Management' ? (

            <RoomManagement />

          ) : active === 'Medical Records' ? (

            <MedicalRecords />

          ) : active === 'Medicine Reminders' ? (

            <MedicineReminders />

          ) : active === 'Staff Management' ? (

            <StaffManagement />

          ) : active === 'Visitor Management' ? (

            <VisitorManagement />

          ) : active === 'Meal Management' ? (

            <MealManagement />

          ) : active === 'Emergency Alerts' ? (

            <EmergencyAlerts />

          ) : active === 'Admission Management' ? (

            <AdmissionManagement />

          ) : active === 'Reports' ? (

            <Reports />

          ) : active === 'Settings' ? (

            <SettingsPage />

          ) : (

            <div className="admin-panel module-placeholder">

              <div className="placeholder-icon">
                <ClipboardList size={32} />
              </div>

              <h2>{active}</h2>

              <p>
                This module is ready for its dedicated frontend screen.
              </p>

              <span>
                We will build this page with forms, tables,
                filters and demo interactions.
              </span>

              <button
                className="admin-primary-button"
                onClick={() => setActive('Dashboard')}
              >
                Back to Dashboard
              </button>

            </div>

          )}

          <footer className="admin-footer">
            © 2026 OLD HOME · Care with dignity, every day.
          </footer>

        </div>

      </main>

    </div>
  )
}

/* DASHBOARD COMPONENTS */

function Stat({
  icon,
  label,
  value,
  detail,
  trend
}: {
  icon: ReactNode
  label: string
  value: string
  detail: string
  trend: string
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-trend">{trend}</span>
      </div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </div>
  )
}

function Legend({
  color,
  label,
  value
}: {
  color: string
  label: string
  value: string
}) {
  return (
    <div className="legend-row">
      <span style={{ background: color }} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function CareProgress({
  label,
  value
}: {
  label: string
  value: number
}) {
  return (
    <div className="care-progress">
      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="progress-track">
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function ActivityItem({
  icon,
  title,
  detail,
  time
}: {
  icon: ReactNode
  title: string
  detail: string
  time: string
}) {
  return (
    <div className="activity-item">
      <div className="activity-icon">
        {icon}
      </div>
      <div className="activity-copy">
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
      <time>{time}</time>
    </div>
  )
}
