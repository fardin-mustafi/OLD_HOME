

import { useState } from 'react'

import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  UserRound,
  CalendarDays,
  Pill,
  Utensils,
  HeartPulse,
  Users,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  ChevronRight,
  CheckCircle2,
  Activity,
  Droplets,
  Moon,
  Coffee,
  Salad,
  Soup,
  CalendarCheck,
  Sparkles
} from 'lucide-react'


import './ResidentDashboard.css'

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Profile', icon: UserRound },
  { name: 'My Schedule', icon: CalendarDays },
  { name: 'Medication', icon: Pill },
  { name: 'Meals', icon: Utensils },
  { name: 'Health & Wellness', icon: HeartPulse },
  { name: 'Family Visits', icon: Users },
  { name: 'Announcements', icon: Bell }
]

const activities = [
  { time: '08:00 AM', title: 'Morning Breakfast', detail: 'Dining Hall', icon: Coffee, color: 'orange' },
  { time: '10:00 AM', title: 'Health Checkup', detail: 'Medical Room', icon: HeartPulse, color: 'green' },
  { time: '12:30 PM', title: 'Lunch Time', detail: 'Dining Hall', icon: Soup, color: 'purple' },
  { time: '04:00 PM', title: 'Garden Walk', detail: 'Main Garden', icon: Activity, color: 'blue' }
]

const medicationList = [
  { name: 'Vitamin D', time: '09:00 AM', status: 'Completed', dose: '1 tablet' },
  { name: 'Calcium Supplement', time: '01:00 PM', status: 'Upcoming', dose: '1 tablet' },
  { name: 'Prescribed Medication', time: '08:00 PM', status: 'Upcoming', dose: 'As prescribed' }
]

const meals = [
  { name: 'Breakfast', description: 'Oatmeal, fruit & milk', time: '08:00 AM', icon: Coffee, color: 'breakfast' },
  { name: 'Lunch', description: 'Rice, vegetables & fish', time: '12:30 PM', icon: Soup, color: 'lunch' },
  { name: 'Dinner', description: 'Light soup & salad', time: '07:00 PM', icon: Salad, color: 'dinner' }
]

export default function ResidentDashboard() {
  const navigate = useNavigate()

  const [activePage, setActivePage] = useState('Overview')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [query, setQuery] = useState('')

  const selectPage = (page: string) => {
    setActivePage(page)
    setMobileMenu(false)
    setQuery('')
  }

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setMobileMenu(open => !open)
    } else {
      setSidebarCollapsed(collapsed => !collapsed)
    }
  }

  const signOut = () => navigate('/login')

  const filteredActivities = activities.filter(item =>
    `${item.title} ${item.detail}`.toLowerCase().includes(query.toLowerCase())
  )

  const renderMealList = () => (
    <div className="resident-meal-list">
      {meals.map(item => {
        const Icon = item.icon
        return (
          <div className="resident-meal-item" key={item.name}>
            <div className={`resident-meal-icon ${item.color}`}>
              <Icon />
            </div>
            <div>
              <strong>{item.name}</strong>
              <span>{item.description}</span>
            </div>
            <small>{item.time}</small>
          </div>
        )
      })}
    </div>
  )

  const renderOverview = () => (
    <>
      <section className="resident-welcome">
        <div className="resident-welcome-text">
          <span className="resident-eyebrow">
            <Sparkles size={14} /> YOUR PERSONAL CARE SPACE
          </span>
          <h2>Good day, Mr. Rahman! 👋</h2>
          <p>
            Welcome to your resident portal. Here is your daily
            overview to help you stay happy, healthy and connected.
          </p>
          <button
            onClick={() => selectPage('My Profile')}
            className="resident-welcome-btn"
          >
            View My Profile <ChevronRight size={16} />
          </button>
        </div>
        <div className="resident-welcome-art">
          <HeartPulse size={90} strokeWidth={1.1} />
          <span>Care • Comfort • Community</span>
        </div>
      </section>

      <section className="resident-stat-grid">
        <div className="resident-stat-card">
          <div className="resident-stat-icon green"><CalendarCheck /></div>
          <span>Today's Activities</span>
          <strong>04</strong>
          <small>Planned for today</small>
        </div>

        <div className="resident-stat-card">
          <div className="resident-stat-icon purple"><Pill /></div>
          <span>Medication</span>
          <strong>02 <small className="resident-inline">Pending</small></strong>
          <small>Next dose at 01:00 PM</small>
        </div>

        <div className="resident-stat-card">
          <div className="resident-stat-icon orange"><Users /></div>
          <span>Family Visits</span>
          <strong>01</strong>
          <small>Upcoming visit request</small>
        </div>

        <div className="resident-stat-card">
          <div className="resident-stat-icon blue"><HeartPulse /></div>
          <span>Wellness</span>
          <strong>Good</strong>
          <small>Keep up your routine!</small>
        </div>
      </section>

      <div className="resident-content-grid">
        <section className="resident-panel resident-schedule-panel">
          <div className="resident-panel-heading">
            <div>
              <span className="resident-panel-label">YOUR DAY</span>
              <h3>Today's Schedule</h3>
            </div>
            <button className="resident-text-btn" onClick={() => selectPage('My Schedule')}>
              View all <ChevronRight size={15} />
            </button>
          </div>

          <div className="resident-timeline">
            {activities.map((item, index) => {
              const Icon = item.icon
              return (
                <div className="resident-timeline-item" key={item.title}>
                  <div className={`resident-timeline-icon ${item.color}`}>
                    <Icon size={18} />
                  </div>
                  <div className="resident-timeline-info">
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </div>
                  <span className="resident-time">{item.time}</span>
                  {index !== activities.length - 1 && (
                    <div className="resident-timeline-line" />
                  )}
                </div>
              )
            })}
          </div>
        </section>

        <section className="resident-panel">
          <div className="resident-panel-heading">
            <div>
              <span className="resident-panel-label">HEALTH ROUTINE</span>
              <h3>Medication Overview</h3>
            </div>
            <div className="resident-heading-icon"><Pill size={19} /></div>
          </div>

          <div className="resident-medication-list">
            {medicationList.map(item => (
              <div className="resident-medication-item" key={item.name}>
                <div className="resident-med-icon"><Pill size={17} /></div>
                <div className="resident-med-info">
                  <strong>{item.name}</strong>
                  <span>{item.dose} · {item.time}</span>
                </div>
                <span className={`resident-status ${item.status === 'Completed' ? 'completed' : 'upcoming'}`}>
                  {item.status === 'Completed' && <CheckCircle2 size={12} />}
                  {item.status}
                </span>
              </div>
            ))}
          </div>

          <button className="resident-full-btn" onClick={() => selectPage('Medication')}>
            View Medication Schedule <ChevronRight size={16} />
          </button>
        </section>
      </div>

      <div className="resident-content-grid">
        <section className="resident-panel">
          <div className="resident-panel-heading">
            <div>
              <span className="resident-panel-label">DAILY NUTRITION</span>
              <h3>Today's Meals</h3>
            </div>
            <button className="resident-text-btn" onClick={() => selectPage('Meals')}>
              View menu <ChevronRight size={15} />
            </button>
          </div>
          {renderMealList()}
        </section>

        <section className="resident-panel resident-family-card">
          <div className="resident-panel-heading">
            <div>
              <span className="resident-panel-label">STAY CONNECTED</span>
              <h3>Family & Visitors</h3>
            </div>
            <Users size={22} className="resident-family-heading-icon" />
          </div>
          <div className="resident-family-avatar">F</div>
          <h4>Family Visit Request</h4>
          <p>Your family has a visit request awaiting confirmation.</p>
          <div className="resident-family-visit-info">
            <CalendarDays size={17} />
            <span>Check your upcoming visit details.</span>
          </div>
          <button className="resident-full-btn" onClick={() => selectPage('Family Visits')}>
            View Visit Details <ChevronRight size={16} />
          </button>
        </section>
      </div>
    </>
  )

  const renderSection = () => {
    switch (activePage) {
      case 'My Profile':
        return (
          <section className="resident-panel resident-detail-panel">
            <div className="resident-profile-banner">
              <div className="resident-profile-avatar">MR</div>
              <div>
                <h2>Mr. Rahman</h2>
                <p>Resident · Room 204 · OLD HOME</p>
              </div>
            </div>
            <h3>Personal Information</h3>
            <div className="resident-detail-grid">
              <div><span>Full Name</span><strong>Mr. Rahman</strong></div>
              <div><span>Room Number</span><strong>204</strong></div>
              <div><span>Resident ID</span><strong>RES-0024</strong></div>
              <div><span>Emergency Contact</span><strong>Family Contact</strong></div>
              <div><span>Care Status</span><strong>Active Resident</strong></div>
              <div><span>Residence</span><strong>OLD HOME</strong></div>
            </div>
          </section>
        )

      case 'My Schedule':
        return (
          <section className="resident-panel">
            <div className="resident-panel-heading">
              <div>
                <span className="resident-panel-label">DAILY PLANNER</span>
                <h3>Your Activities</h3>
              </div>
              <CalendarDays />
            </div>

            {filteredActivities.length > 0 ? (
              filteredActivities.map(item => {
                const Icon = item.icon
                return (
                  <div className="resident-list-row" key={item.title}>
                    <div className={`resident-timeline-icon ${item.color}`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.detail}</span>
                    </div>
                    <b>{item.time}</b>
                  </div>
                )
              })
            ) : (
              <p className="resident-note">No matching activities found.</p>
            )}
          </section>
        )

      case 'Medication':
        return (
          <section className="resident-panel">
            <div className="resident-panel-heading">
              <div>
                <span className="resident-panel-label">HEALTH ROUTINE</span>
                <h3>Medication Schedule</h3>
              </div>
              <Pill />
            </div>

            {medicationList.map(item => (
              <div className="resident-list-row" key={item.name}>
                <div className="resident-med-icon"><Pill size={18} /></div>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.dose} · {item.time}</span>
                </div>
                <span className={`resident-status ${item.status === 'Completed' ? 'completed' : 'upcoming'}`}>
                  {item.status}
                </span>
              </div>
            ))}

            <p className="resident-note">
              Medication information shown here is demonstration data.
              Follow your care team's actual instructions.
            </p>
          </section>
        )

      case 'Meals':
        return (
          <section className="resident-panel">
            <div className="resident-panel-heading">
              <div>
                <span className="resident-panel-label">DAILY NUTRITION</span>
                <h3>Today's Meal Plan</h3>
              </div>
              <Utensils />
            </div>
            {renderMealList()}
            <p className="resident-note">
              Sample menu for demonstration. Confirm dietary requirements with care staff.
            </p>
          </section>
        )

      case 'Health & Wellness':
        return (
          <section className="resident-panel">
            <div className="resident-panel-heading">
              <div>
                <span className="resident-panel-label">YOUR WELLNESS</span>
                <h3>Health & Wellness</h3>
              </div>
              <HeartPulse />
            </div>

            <div className="resident-wellness-grid">
              <div className="resident-wellness-card">
                <HeartPulse />
                <strong>Wellness Status</strong>
                <span>Good</span>
              </div>
              <div className="resident-wellness-card">
                <Droplets />
                <strong>Hydration</strong>
                <span>Remember to drink water</span>
              </div>
              <div className="resident-wellness-card">
                <Activity />
                <strong>Daily Activity</strong>
                <span>Garden walk scheduled</span>
              </div>
              <div className="resident-wellness-card">
                <Moon />
                <strong>Rest</strong>
                <span>Maintain a regular routine</span>
              </div>
            </div>

            <p className="resident-note">
              This is a demonstration interface, not a medical record or health assessment.
            </p>
          </section>
        )

      case 'Family Visits':
        return (
          <section className="resident-panel">
            <div className="resident-panel-heading">
              <div>
                <span className="resident-panel-label">STAY CONNECTED</span>
                <h3>Family Visits</h3>
              </div>
              <Users />
            </div>

            <div className="resident-visit-card">
              <div className="resident-family-avatar">F</div>
              <div>
                <strong>Family Visit Request</strong>
                <p>Your family has a visit request awaiting confirmation.</p>
                <span>
                  <CalendarDays size={14} /> Contact reception for visit details.
                </span>
              </div>
            </div>

            <p className="resident-note">
              Visit information is illustrative. Please contact reception for confirmed bookings.
            </p>
          </section>
        )

      case 'Announcements':
        return (
          <section className="resident-panel">
            <div className="resident-panel-heading">
              <div>
                <span className="resident-panel-label">STAY INFORMED</span>
                <h3>Announcements</h3>
              </div>
              <Bell />
            </div>

            <div className="resident-announcement">
              <span className="resident-announcement-tag">GENERAL NOTICE</span>
              <h4>Welcome to OLD HOME</h4>
              <p>
                We are committed to making every day comfortable, safe and meaningful for our residents.
              </p>
              <small>Management Team</small>
            </div>

            <div className="resident-announcement">
              <span className="resident-announcement-tag">DAILY ACTIVITIES</span>
              <h4>Today's Garden Walk</h4>
              <p>Residents are welcome to join the scheduled outdoor activity.</p>
              <small>Care Team</small>
            </div>
          </section>
        )

      default:
        return renderOverview()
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
          <div className="resident-brand-icon">
            <HeartPulse size={25} />
          </div>
          <div className="resident-brand-copy">
            <strong>OLD HOME</strong>
            <span>RESIDENT PORTAL</span>
          </div>
          <button
            className="resident-mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <span className="resident-section-label">MY SPACE</span>

        <nav className="resident-menu" aria-label="Resident dashboard navigation">
          {menuItems.map(item => {
            const Icon = item.icon
            return (
              <button
                type="button"
                key={item.name}
                className={`resident-menu-item ${activePage === item.name ? 'resident-active' : ''}`}
                title={item.name}
                onClick={() => selectPage(item.name)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="resident-sidebar-bottom">
          <div className="resident-help">
            <HeartPulse size={20} />
            <strong>Your comfort matters</strong>
            <span>We're here to support you.</span>
          </div>

          <button className="resident-menu-item resident-logout" onClick={signOut}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>

          <div className="resident-user">
            <div className="resident-user-avatar">MR</div>
            <div>
              <strong>Mr. Rahman</strong>
              <span>Resident · Room 204</span>
            </div>
          </div>
        </div>
      </aside>

      <main className={`resident-main ${sidebarCollapsed ? 'resident-main-collapsed' : ''}`}>
        <header className="resident-topbar">
          <div className="resident-topbar-left">
            <button
              className="resident-toggle"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <div>
              <span className="resident-breadcrumb">OLD HOME / RESIDENT</span>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="resident-topbar-actions">
            <label className="resident-search">
              <Search size={17} />
              <input
                placeholder={`Search ${activePage.toLowerCase()}...`}
                value={query}
                onChange={event => setQuery(event.target.value)}
                aria-label="Search dashboard"
              />
            </label>

            <button
              className="resident-notification"
              onClick={() => selectPage('Announcements')}
              aria-label="View announcements"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="resident-date">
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

        <div className="resident-content">
          {activePage === 'My Schedule' && query && (
            <p className="resident-search-result">
              {filteredActivities.length} matching activities found.
            </p>
          )}

          {activePage === 'Overview' ? renderOverview() : renderSection()}

          <footer className="resident-footer">
            © 2026 OLD HOME · Care with dignity, every day.
          </footer>
        </div>
      </main>
    </div>
  )
}
