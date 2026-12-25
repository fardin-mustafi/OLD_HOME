import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  HeartPulse,
  CalendarDays,
  Clock3,
  UserRound,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ArrowRight
} from 'lucide-react'

import FamilyDashboardOverview from './FamilyDashboardOverview'
import FamilyResidentUpdates from './FamilyResidentUpdates'
import FamilyVisitBooking from './FamilyVisitBooking'
import FamilyMyVisits from './FamilyMyVisits'
import FamilyProfile from './FamilyProfile'
import { familyDemoProfile } from './familyDemoProfile'
import { readVisitorRecords } from './familyVisitStorage'
import './FamilyDashboard.css'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Resident Updates', icon: HeartPulse },
  { name: 'Visit Booking', icon: CalendarDays },
  { name: 'My Visits', icon: Clock3 },
  { name: 'Profile', icon: UserRound }
]

export default function FamilyDashboard() {
  const navigate = useNavigate()
  const [activePage, setActivePage] = useState('Dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [search, setSearch] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [visits, setVisits] = useState(readVisitorRecords)

  useEffect(() => {
    const refreshVisits = (event: StorageEvent) => {
      if (event.key === 'oldhome_visitors' || event.key === null) {
        setVisits(readVisitorRecords())
      }
    }

    window.addEventListener('storage', refreshVisits)
    return () => window.removeEventListener('storage', refreshVisits)
  }, [])

  const familyVisits = useMemo(() =>
    visits.filter(visit =>
      visit.email.trim().toLowerCase() === familyDemoProfile.email.toLowerCase() &&
      visit.resident === familyDemoProfile.resident
    ), [visits])

  const searchResults = menuItems.filter(item =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  const selectPage = (page: string) => {
    setActivePage(page)
    setMobileMenu(false)
    setSearch('')
    setSearchFocused(false)
    setNotificationsOpen(false)
  }

  const signOut = () => {
    const confirmed = window.confirm('Are you sure you want to sign out?')
    if (confirmed) navigate('/login')
  }

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setMobileMenu(open => !open)
      return
    }
    setSidebarCollapsed(collapsed => !collapsed)
  }

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <FamilyDashboardOverview visits={familyVisits} onNavigate={selectPage} />
      case 'Resident Updates':
        return <FamilyResidentUpdates />
      case 'Visit Booking':
        return <FamilyVisitBooking onBooked={setVisits} />
      case 'My Visits':
        return <FamilyMyVisits visits={familyVisits} />
      case 'Profile':
        return <FamilyProfile />
      default:
        return <FamilyDashboardOverview visits={familyVisits} onNavigate={selectPage} />
    }
  }

  return (
    <div className="family-shell">
      {mobileMenu && (
        <button
          type="button"
          className="family-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`family-sidebar ${sidebarCollapsed ? 'family-sidebar-collapsed' : ''} ${mobileMenu ? 'family-sidebar-open' : ''}`}>
        <div className="family-brand">
          <div className="family-brand-icon"><HeartPulse size={25} /></div>
          <div className="family-brand-copy">
            <strong>OLD HOME</strong>
            <span>CARE MANAGEMENT</span>
          </div>
          <button type="button" className="family-mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="family-sidebar-divider" />
        <span className="family-section-label">MAIN MENU</span>

        <nav className="family-menu" aria-label="Family dashboard">
          {menuItems.map(item => {
            const Icon = item.icon
            return (
              <button
                type="button"
                key={item.name}
                className={`family-menu-item ${activePage === item.name ? 'family-active' : ''}`}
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

        <div className="family-sidebar-bottom">
          <div className="family-help">
            <HeartPulse size={20} />
            <strong>Care with dignity</strong>
            <span>Every resident matters.</span>
          </div>
          <button type="button" className="family-menu-item family-logout" aria-label="Sign out" title="Sign out" onClick={signOut}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
          <div className="family-user">
            <div className="family-user-avatar">{familyDemoProfile.name.split(' ').map(part => part[0]).join('')}</div>
            <div><strong>{familyDemoProfile.name}</strong><span>Family Member</span></div>
          </div>
        </div>
      </aside>

      <main className={`family-main ${sidebarCollapsed ? 'family-main-collapsed' : ''}`}>
        <header className="family-topbar">
          <div className="family-topbar-left">
            <button type="button" className="family-mobile-menu" onClick={toggleSidebar} aria-label="Toggle sidebar" title={window.innerWidth <= 900 ? 'Open navigation' : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={window.innerWidth <= 900 ? mobileMenu : !sidebarCollapsed}>
              <Menu size={20} />
            </button>
            <div>
              <span className="family-breadcrumb">OLD HOME / FAMILY PORTAL</span>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="family-topbar-actions">
            <div className="family-search-wrap">
              <label className="family-search">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search family pages..."
                  value={search}
                  onFocus={() => setSearchFocused(true)}
                  onChange={event => setSearch(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' && searchResults[0]) selectPage(searchResults[0].name)
                    if (event.key === 'Escape') setSearchFocused(false)
                  }}
                  aria-label="Search family dashboard pages"
                />
              </label>
              {searchFocused && search.trim() && (
                <div className="family-search-results">
                  {searchResults.map(item => (
                    <button type="button" key={item.name} onMouseDown={() => selectPage(item.name)}>
                      {item.name}<ArrowRight size={14} />
                    </button>
                  ))}
                  {searchResults.length === 0 && <span>No pages found.</span>}
                </div>
              )}
            </div>

            <div className="family-notification-wrap">
              <button
                type="button"
                className="family-notification"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen(open => !open)}
              >
                <Bell size={18} />
                {familyVisits.some(visit => ['Approved', 'Declined', 'Rejected', 'Rescheduled'].includes(visit.status)) && <i />}
              </button>
              {notificationsOpen && (
                <div className="family-notification-panel">
                  <strong>Notifications</strong>
                  {familyVisits.slice(0, 3).map(visit => (
                    <button type="button" key={visit.id} onClick={() => selectPage('My Visits')}>
                      <span>Your visit request for {visit.resident}</span>
                      <small>{visit.status === 'Rejected' ? 'Declined' : visit.status}</small>
                    </button>
                  ))}
                  {familyVisits.length === 0 && <p>No visit updates yet.</p>}
                </div>
              )}
            </div>

            <div className="family-date">
              <span>Today</span>
              <strong>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
            </div>
          </div>
        </header>

        <section className="family-content">{renderPage()}</section>
        <footer className="family-footer">© 2026 OLD HOME · Care with dignity, every day.</footer>
      </main>
    </div>
  )
}
