import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Utensils,
  Pill,
  Siren,
  UserRound,
  HeartPulse,
  LogOut,
  Menu,
  X,
  Bell,
  Search
} from 'lucide-react'

import DashboardHome from './DashboardHome'
import MealsPage from './MealsPage'
import RemindersPage from './RemindersPage'
import EmergencyHelpPage from './EmergencyHelpPage'
import ProfilePage from './ProfilePage'
import { residentDemoProfile } from './residentDemoData'
import './ResidentDashboard.css'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Meals', icon: Utensils },
  { name: 'Reminders', icon: Pill },
  { name: 'Emergency Help', icon: Siren },
  { name: 'Profile', icon: UserRound }
]

export default function ResidentDashboard() {
  const navigate = useNavigate()
  const [activePage, setActivePage] = useState('Dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [query, setQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const selectPage = (page: string) => {
    setActivePage(page)
    setMobileMenu(false)
    setQuery('')
    setNotificationsOpen(false)
  }

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setMobileMenu(open => !open)
      return
    }
    setSidebarCollapsed(collapsed => !collapsed)
  }

  const signOut = () => {
    if (window.confirm('Are you sure you want to sign out?')) navigate('/login')
  }

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <DashboardHome query={query} onNavigate={selectPage} />
      case 'Meals':
        return <MealsPage query={query} />
      case 'Reminders':
        return <RemindersPage query={query} />
      case 'Emergency Help':
        return <EmergencyHelpPage />
      case 'Profile':
        return <ProfilePage />
      default:
        return <DashboardHome query={query} onNavigate={selectPage} />
    }
  }

  return (
    <div className="resident-shell">
      {mobileMenu && (
        <button
          type="button"
          className="resident-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`resident-sidebar ${sidebarCollapsed ? 'resident-sidebar-collapsed' : ''} ${mobileMenu ? 'resident-sidebar-open' : ''}`}>
        <div className="resident-brand">
          <div className="resident-brand-icon"><HeartPulse size={25} /></div>
          <div className="resident-brand-copy">
            <strong>OLD HOME</strong>
            <span>CARE MANAGEMENT</span>
          </div>
          <button type="button" className="resident-mobile-close" aria-label="Close menu" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <span className="resident-section-label">MAIN MENU</span>
        <nav className="resident-menu" aria-label="Resident dashboard">
          {menuItems.map(item => {
            const Icon = item.icon
            return (
              <button
                type="button"
                key={item.name}
                className={`resident-menu-item ${activePage === item.name ? 'resident-active' : ''}`}
                aria-label={item.name}
                title={item.name}
                aria-current={activePage === item.name ? 'page' : undefined}
                onClick={() => selectPage(item.name)}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="resident-sidebar-bottom">
          <div className="resident-help">
            <HeartPulse size={21} />
            <strong>Care with dignity</strong>
            <span>We are here to help you.</span>
          </div>
          <button type="button" className="resident-menu-item resident-logout" aria-label="Sign out" title="Sign out" onClick={signOut}>
            <LogOut size={19} /><span>Sign Out</span>
          </button>
          <div className="resident-user">
            <div className="resident-user-avatar">{residentDemoProfile.name.charAt(0)}</div>
            <div><strong>{residentDemoProfile.name}</strong><span>Resident · Room {residentDemoProfile.room}</span></div>
          </div>
        </div>
      </aside>

      <main className={`resident-main ${sidebarCollapsed ? 'resident-main-collapsed' : ''}`}>
        <header className="resident-topbar">
          <div className="resident-topbar-left">
            <button type="button" className="resident-mobile-menu" aria-label="Toggle sidebar" title={window.innerWidth <= 900 ? 'Open navigation' : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={window.innerWidth <= 900 ? mobileMenu : !sidebarCollapsed} onClick={toggleSidebar}>
              <Menu size={21} />
            </button>
            <div>
              <span className="resident-breadcrumb">OLD HOME / RESIDENT PORTAL</span>
              <h1>{activePage}</h1>
            </div>
          </div>
          <div className="resident-topbar-actions">
            <label className="resident-search">
              <Search size={19} />
              <input
                type="search"
                placeholder={`Search ${activePage.toLowerCase()}...`}
                value={query}
                onChange={event => setQuery(event.target.value)}
                aria-label={`Search ${activePage}`}
              />
            </label>
            <div className="resident-notification-wrap">
              <button
                type="button"
                className="resident-notification"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen(open => !open)}
              >
                <Bell size={20} />
              </button>
              {notificationsOpen && (
                <div className="resident-notification-panel" role="status">
                  <strong>Today’s reminders</strong>
                  <span>Your medicine and appointment reminders are on the Dashboard.</span>
                  <button type="button" onClick={() => selectPage('Reminders')}>View Reminders</button>
                </div>
              )}
            </div>
            <div className="resident-date">
              <span>Today</span>
              <strong>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
            </div>
          </div>
        </header>

        <section className="resident-content">{renderPage()}</section>
        <footer className="resident-footer">© 2026 OLD HOME · Care with dignity, every day.</footer>
      </main>
    </div>
  )
}
