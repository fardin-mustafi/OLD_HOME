
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  Users,
  FileText,
  Pill,
  ClipboardList,
  Activity,
  Siren,
  CalendarDays,
  UserRound,
  HeartPulse,
  LogOut,
  Menu,
  X,
  Bell
} from 'lucide-react'

// ======================================
// NURSE MODULE IMPORTS
// ======================================

import NurseOverview from './NurseOverview'
import NurseResidents from './NurseResidents'
import NurseMedicalRecords from './NurseMedicalRecords'
import NurseMedicineSchedule from './NurseMedicineSchedule'
import NurseDailyCareTasks from './NurseDailyCareTasks'
import NurseHealthObservations from './NurseHealthObservations'
import NurseEmergencyAlerts from './NurseEmergencyAlerts'
import NurseAppointments from './NurseAppointments'
import NurseProfile from './NurseProfile'

import './NurseDashboard.css'

// ======================================
// SIDEBAR MENU
// ======================================

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'My Residents', icon: Users },
  { name: 'Medical Records', icon: FileText },
  { name: 'Medicine Schedule', icon: Pill },
  { name: 'Daily Care Tasks', icon: ClipboardList },
  { name: 'Health Observations', icon: Activity },
  { name: 'Emergency Alerts', icon: Siren },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Profile', icon: UserRound }
]

// ======================================
// MAIN NURSE DASHBOARD
// ======================================

export default function NurseDashboard() {

  const navigate = useNavigate()

  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // ======================================
  // LOGOUT
  // ======================================

  const handleLogout = () => {

    const confirmed = window.confirm(
      'Are you sure you want to sign out?'
    )

    if (confirmed) {
      navigate('/login')
    }

  }

  // ======================================
  // SIDEBAR NAVIGATION
  // ======================================

  const handleNavigation = (menuName: string) => {

    setActiveMenu(menuName)

    if (window.innerWidth <= 650) {
      setSidebarOpen(false)
    }

  }

  // ======================================
  // BACK TO DASHBOARD
  // ======================================

  const goToDashboard = () => {
    setActiveMenu('Dashboard')
  }

  // ======================================
  // MAIN RENDER
  // ======================================

  return (

    <div className="nurse-layout">

      {/* ==================================
          SIDEBAR
      ================================== */}

      <aside
        className={`nurse-sidebar ${
          sidebarOpen ? '' : 'collapsed'
        }`}
      >

        {/* BRAND */}

        <div className="nurse-brand">

          <div className="nurse-brand-icon">
            <HeartPulse size={27} />
          </div>

          {sidebarOpen && (

            <div className="nurse-brand-text">
              <strong>OLD HOME</strong>
              <span>NURSING CARE</span>
            </div>

          )}

          <button
            className="nurse-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

        </div>

        <div className="nurse-sidebar-divider" />

        {sidebarOpen && (
          <span className="nurse-menu-label">
            MAIN MENU
          </span>
        )}

        {/* NAVIGATION */}

        <nav className="nurse-navigation">

          {menuItems.map(item => {

            const Icon = item.icon

            return (

              <button
                key={item.name}
                className={`nurse-nav-item ${
                  activeMenu === item.name ? 'active' : ''
                }`}
                onClick={() => handleNavigation(item.name)}
                title={item.name}
                aria-current={
                  activeMenu === item.name ? 'page' : undefined
                }
              >

                <Icon size={19} />

                {sidebarOpen && (
                  <span>{item.name}</span>
                )}

              </button>

            )

          })}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="nurse-sidebar-bottom">

          <div className="nurse-care-message">

            <HeartPulse size={19} />

            {sidebarOpen && (

              <div>
                <strong>Care with dignity</strong>
                <span>Every resident matters.</span>
              </div>

            )}

          </div>

          {/* LOGOUT */}

          <button
            className="nurse-logout"
            onClick={handleLogout}
          >

            <LogOut size={18} />

            {sidebarOpen && (
              <span>Sign Out</span>
            )}

          </button>

        </div>

      </aside>

      {/* ==================================
          MAIN AREA
      ================================== */}

      <main className="nurse-main">

        {/* TOP HEADER */}

        <header className="nurse-topbar">

          <div className="nurse-topbar-left">

            <button
              className="nurse-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >

              <Menu size={21} />

            </button>

            <div>

              <span className="nurse-breadcrumb">
                OLD HOME / CARE STAFF
              </span>

              <h2>{activeMenu}</h2>

            </div>

          </div>

          {/* HEADER RIGHT */}

          <div className="nurse-topbar-right">

            <button
              className="nurse-notification"
              title="Notifications"
              aria-label="Notifications"
            >

              <Bell size={19} />

              <span />

            </button>

            <div className="nurse-date">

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

        {/* ==================================
            PAGE CONTENT
        ================================== */}

        <section className="nurse-content">

          {/* 1. DASHBOARD */}

          {activeMenu === 'Dashboard' && (
            <NurseOverview />
          )}

          {/* 2. MY RESIDENTS */}

          {activeMenu === 'My Residents' && (
            <NurseResidents />
          )}

          {/* 3. MEDICAL RECORDS */}

          {activeMenu === 'Medical Records' && (
            <NurseMedicalRecords />
          )}

          {/* 4. MEDICINE SCHEDULE */}

          {activeMenu === 'Medicine Schedule' && (
            <NurseMedicineSchedule />
          )}

          {/* 5. DAILY CARE TASKS */}

          {activeMenu === 'Daily Care Tasks' && (
            <NurseDailyCareTasks />
          )}

          {/* 6. HEALTH OBSERVATIONS */}

          {activeMenu === 'Health Observations' && (
            <NurseHealthObservations />
          )}

          {/* 7. EMERGENCY ALERTS */}

          {activeMenu === 'Emergency Alerts' && (
            <NurseEmergencyAlerts />
          )}

          {/* 8. APPOINTMENTS */}

          {activeMenu === 'Appointments' && (
            <NurseAppointments />
          )}

          {/* 9. PROFILE */}

          {activeMenu === 'Profile' && (
            <NurseProfile />
          )}

          {/* OTHER MODULES */}

          {![
            'Dashboard',
            'My Residents',
            'Medical Records',
            'Medicine Schedule',
            'Daily Care Tasks',
            'Health Observations',
            'Emergency Alerts',
            'Appointments',
            'Profile'
          ].includes(activeMenu) && (

            <div className="nurse-coming-soon">

              <div className="nurse-coming-icon">
                <HeartPulse size={32} />
              </div>

              <h2>{activeMenu}</h2>

              <p>
                This module will be developed separately
                with its own TSX and CSS files.
              </p>

              <button onClick={goToDashboard}>
                Back to Dashboard
              </button>

            </div>

          )}

        </section>

        {/* FOOTER */}

        <footer className="nurse-footer">
          © 2026 OLD HOME · Nursing Care Management
        </footer>

      </main>

    </div>

  )

}
