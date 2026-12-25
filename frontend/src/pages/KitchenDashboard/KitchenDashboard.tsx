
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  CalendarDays,
  Utensils,
  ChefHat,
  HeartPulse,
  Users,
  Package,
  ShoppingBasket,
  UserRound,
  LogOut,
  Menu,
  X,
  Bell
} from 'lucide-react'

import KitchenOverview from './KitchenOverview'
import KitchenMealPlanning from './KitchenMealPlanning'
import KitchenFoodMenu from './KitchenFoodMenu'
import KitchenMealPreparation from './KitchenMealPreparation'
import KitchenDietaryRequirements from './KitchenDietaryRequirements'
import KitchenMealDistribution from './KitchenMealDistribution'
import KitchenInventory from './KitchenInventory'
import KitchenStockRequests from './KitchenStockRequests'
import KitchenProfile from './KitchenProfile'

import './KitchenDashboard.css'

// ======================================
// SIDEBAR MENU
// ======================================

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Meal Planning', icon: CalendarDays },
  { name: 'Food Menu Management', icon: Utensils },
  { name: 'Meal Preparation', icon: ChefHat },
  { name: 'Dietary Requirements', icon: HeartPulse },
  { name: 'Resident Meal Distribution', icon: Users },
  { name: 'Kitchen Inventory', icon: Package },
  { name: 'Food Stock & Requests', icon: ShoppingBasket },
  { name: 'Profile', icon: UserRound }
]

// ======================================
// MAIN KITCHEN DASHBOARD
// ======================================

export default function KitchenDashboard() {
  const navigate = useNavigate()

  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    const handleKitchenNavigation = (event: Event) => {
      const menuName = (event as CustomEvent<string>).detail
      setActiveMenu(menuName)
    }

    window.addEventListener('kitchen-navigate', handleKitchenNavigation)
    const handleResize = () => {
      if (window.innerWidth <= 900) {
        setSidebarCollapsed(false)
        setMobileMenu(false)
      } else {
        setMobileMenu(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('kitchen-navigate', handleKitchenNavigation)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // LOGOUT
  const handleLogout = () => {
    const confirmed = window.confirm(
      'Are you sure you want to sign out?'
    )

    if (confirmed) {
      navigate('/login')
    }
  }

  // NAVIGATION
  const handleNavigation = (menuName: string) => {
    setActiveMenu(menuName)

    if (window.innerWidth <= 900) {
      setMobileMenu(false)
    }
  }

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setSidebarCollapsed(false)
      setMobileMenu(open => !open)
      return
    }
    setSidebarCollapsed(collapsed => !collapsed)
  }

  // BACK TO DASHBOARD
  const goToDashboard = () => {
    setActiveMenu('Dashboard')
  }

  // PAGE CONTENT
  const renderContent = () => {
    switch (activeMenu) {
      case 'Dashboard':
        return <KitchenOverview />

      case 'Meal Planning':
        return <KitchenMealPlanning />

      case 'Food Menu Management':
        return <KitchenFoodMenu />

      case 'Meal Preparation':
        return <KitchenMealPreparation />

      case 'Dietary Requirements':
        return <KitchenDietaryRequirements />

      case 'Resident Meal Distribution':
        return <KitchenMealDistribution />

      case 'Kitchen Inventory':
        return <KitchenInventory />

      case 'Food Stock & Requests':
        return <KitchenStockRequests />

      case 'Profile':
        return <KitchenProfile />

      default:
        return (
          <div className="kitchen-coming-soon">
            <div className="kitchen-coming-icon">
              <ChefHat size={32} />
            </div>

            <h2>{activeMenu}</h2>

            <p>
              This module is not available yet.
            </p>

            <button onClick={goToDashboard}>
              Back to Dashboard
            </button>
          </div>
        )
    }
  }

  return (
    <div className="kitchen-layout">
      {mobileMenu && (
        <button
          type="button"
          className="kitchen-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`kitchen-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenu ? 'mobile-open' : ''}`}
      >

        {/* BRAND */}

        <div className="kitchen-brand">
          <div className="kitchen-brand-icon">
            <HeartPulse size={25} />
          </div>

          {!sidebarCollapsed && (
            <div className="kitchen-brand-text">
              <strong>OLD HOME</strong>
              <span>KITCHEN MANAGEMENT</span>
            </div>
          )}

          <button
            className="kitchen-mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close sidebar"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        {!sidebarCollapsed && (
          <span className="kitchen-menu-label">
            MAIN MENU
          </span>
        )}

        {/* NAVIGATION */}

        <nav className="kitchen-navigation">
          {menuItems.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                type="button"
                className={`kitchen-nav-item ${
                  activeMenu === item.name ? 'active' : ''
                }`}
                aria-label={item.name}
                onClick={() => handleNavigation(item.name)}
                title={item.name}
                aria-current={
                  activeMenu === item.name ? 'page' : undefined
                }
              >
                <Icon size={19} />

                {!sidebarCollapsed && (
                  <span>{item.name}</span>
                )}
              </button>
            )
          })}
        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="kitchen-sidebar-bottom">

          <div className="kitchen-care-message">
            <HeartPulse size={19} />

            {!sidebarCollapsed && (
              <div>
                <strong>Healthy meals, happy lives</strong>
                <span>Nutrition matters every day.</span>
              </div>
            )}
          </div>

          {/* LOGOUT */}

          <button
            className="kitchen-logout"
            onClick={handleLogout}
            type="button"
          >
            <LogOut size={18} />

            {!sidebarCollapsed && (
              <span>Sign Out</span>
            )}
          </button>

        </div>
      </aside>

      {/* MAIN AREA */}

      <main className="kitchen-main">

        {/* TOP HEADER */}

        <header className="kitchen-topbar">

          <div className="kitchen-topbar-left">

            <button
              className="kitchen-menu-toggle"
              onClick={toggleSidebar}
              aria-label={
                window.innerWidth <= 900
                  ? mobileMenu ? 'Close navigation' : 'Open navigation'
                  : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
              }
              title={
                window.innerWidth <= 900
                  ? mobileMenu ? 'Close navigation' : 'Open navigation'
                  : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
              }
              aria-expanded={window.innerWidth <= 900 ? mobileMenu : !sidebarCollapsed}
              type="button"
            >
              <Menu size={21} />
            </button>

            <div>
              <span className="kitchen-breadcrumb">
                OLD HOME / KITCHEN STAFF
              </span>

              <h2>{activeMenu}</h2>
            </div>

          </div>

          {/* HEADER RIGHT */}

          <div className="kitchen-topbar-right">

            <button
              className="kitchen-notification"
              title="Notifications"
              aria-label="Notifications"
              type="button"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="kitchen-date">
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

        <section className="kitchen-content">
          {renderContent()}
        </section>

        {/* FOOTER */}

        <footer className="kitchen-footer">
          © 2026 OLD HOME · Kitchen Management
        </footer>

      </main>
    </div>
  )
}
