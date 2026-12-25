import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  LogIn,
  FileText,
  ClipboardCheck,
  BedDouble,
  UserRound,
  HeartPulse,
  Menu,
  X,
  Search,
  Bell,
  LogOut
} from 'lucide-react'

import ReceptionOverview from './ReceptionOverview'
import ReceptionVisitRequests from './ReceptionVisitRequests'
import ReceptionCheckInOut from './ReceptionCheckInOut'
import ReceptionAdmissionApplications from './ReceptionAdmissionApplications'
import ReceptionDocuments from './ReceptionDocuments'
import ReceptionAssessment from './ReceptionAssessment'
import ReceptionRoomAvailability from './ReceptionRoomAvailability'
import ReceptionProfile from './ReceptionProfile'
import { receptionDemoProfile } from './receptionData'
import './ReceptionDashboard.css'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Visit Requests', icon: ClipboardList },
  { name: 'Check-in / Check-out', icon: LogIn },
  { name: 'Admission Applications', icon: FileText },
  { name: 'Documents', icon: ClipboardCheck },
  { name: 'Assessment', icon: HeartPulse },
  { name: 'Room Availability', icon: BedDouble },
  { name: 'Profile', icon: UserRound }
]

export default function ReceptionDashboard() {
  const navigate = useNavigate()
  const [activePage, setActivePage] = useState('Dashboard')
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

  const selectPage = (page: string) => {
    setActivePage(page)
    setQuery('')
    setMobileMenu(false)
  }

  const signOut = () => navigate('/login')

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <ReceptionOverview query={query} onNavigate={selectPage} />
      case 'Visit Requests':
        return <ReceptionVisitRequests query={query} />
      case 'Check-in / Check-out':
        return <ReceptionCheckInOut query={query} />
      case 'Admission Applications':
        return <ReceptionAdmissionApplications query={query} />
      case 'Documents':
        return <ReceptionDocuments query={query} />
      case 'Assessment':
        return <ReceptionAssessment query={query} />
      case 'Room Availability':
        return <ReceptionRoomAvailability query={query} />
      case 'Profile':
        return <ReceptionProfile />
      default:
        return <ReceptionOverview query={query} onNavigate={selectPage} />
    }
  }

  return (
    <div className="reception-shell">
      {mobileMenu && (
        <button
          type="button"
          className="reception-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`reception-sidebar ${sidebarCollapsed ? 'reception-sidebar-collapsed' : ''} ${mobileMenu ? 'reception-sidebar-open' : ''}`}>
        <div className="reception-brand">
          <div className="reception-brand-icon"><HeartPulse size={25} /></div>
          <div className="reception-brand-copy">
            <strong>OLD HOME</strong>
            <span>CARE MANAGEMENT</span>
          </div>
          <button type="button" className="reception-mobile-close" aria-label="Close menu" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <span className="reception-section-label">MAIN MENU</span>
        <nav className="reception-menu" aria-label="Reception dashboard">
          {menuItems.map(item => {
            const Icon = item.icon
            return (
              <button
                type="button"
                key={item.name}
                className={`reception-menu-item ${activePage === item.name ? 'reception-active' : ''}`}
                aria-label={item.name}
                title={item.name}
                aria-current={activePage === item.name ? 'page' : undefined}
                onClick={() => selectPage(item.name)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="reception-sidebar-bottom">
          <div className="reception-help">
            <HeartPulse size={20} />
            <strong>Care with dignity</strong>
            <span>Every resident matters.</span>
          </div>
          <button type="button" className="reception-menu-item reception-logout" aria-label="Sign out" title="Sign out" onClick={signOut}>
            <LogOut size={18} /><span>Sign Out</span>
          </button>
          <div className="reception-user">
            <div className="reception-user-avatar">SR</div>
            <div><strong>{receptionDemoProfile.name}</strong><span>{receptionDemoProfile.role}</span></div>
          </div>
        </div>
      </aside>

      <main className={`reception-main ${sidebarCollapsed ? 'reception-main-collapsed' : ''}`}>
        <header className="reception-topbar">
          <div className="reception-topbar-left">
            <button type="button" className="reception-mobile-menu" aria-label="Toggle sidebar" title={window.innerWidth <= 900 ? 'Open navigation' : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={window.innerWidth <= 900 ? mobileMenu : !sidebarCollapsed} onClick={toggleSidebar}>
              <Menu size={20} />
            </button>
            <div>
              <span className="reception-breadcrumb">OLD HOME / RECEPTION</span>
              <h1>{activePage}</h1>
            </div>
          </div>
          <div className="reception-topbar-actions">
            <label className="reception-search">
              <Search size={17} />
              <input
                placeholder={`Search ${activePage.toLowerCase()}...`}
                value={query}
                onChange={event => setQuery(event.target.value)}
                aria-label={`Search ${activePage}`}
              />
            </label>
            <button type="button" className="reception-notification" title="Notifications" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="reception-date">
              <span>Today</span>
              <strong>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
            </div>
          </div>
        </header>

        <div className="reception-content">
          {renderPage()}
          <footer className="reception-footer">© 2026 OLD HOME · Care with dignity, every day.</footer>
        </div>
      </main>
    </div>
  )
}
