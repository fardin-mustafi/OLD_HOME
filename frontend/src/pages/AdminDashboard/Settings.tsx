
import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Settings as SettingsIcon,
  Building2,
  UserRound,
  ShieldCheck,
  Bell,
  LockKeyhole,
  Globe,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  CheckCircle2,
  Clock,
  Users,
  KeyRound
} from 'lucide-react'

import './Settings.css'

type Tab =
  | 'General'
  | 'Profile'
  | 'Users & Roles'
  | 'Notifications'
  | 'Security'
  | 'Preferences'

type GeneralSettings = {
  homeName: string
  email: string
  phone: string
  address: string
  description: string
}

type ProfileSettings = {
  name: string
  email: string
  phone: string
  designation: string
}

type NotificationSettings = {
  email: boolean
  system: boolean
  admissions: boolean
  emergency: boolean
  medicine: boolean
  staff: boolean
}

type SecuritySettings = {
  twoFactor: boolean
  sessionTimeout: string
  loginAlert: boolean
}

type PreferenceSettings = {
  language: string
  dateFormat: string
  timezone: string
}

const defaultGeneral: GeneralSettings = {
  homeName: 'OLD HOME',
  email: 'info@oldhome.com',
  phone: '+880 1700 000000',
  address: 'Dhaka, Bangladesh',
  description: 'Providing quality care with dignity.'
}

const defaultProfile: ProfileSettings = {
  name: 'Administrator',
  email: 'admin@oldhome.com',
  phone: '+880 1700 000001',
  designation: 'Super Admin'
}

const defaultNotifications: NotificationSettings = {
  email: true,
  system: true,
  admissions: true,
  emergency: true,
  medicine: true,
  staff: false
}

const defaultSecurity: SecuritySettings = {
  twoFactor: false,
  sessionTimeout: '30',
  loginAlert: true
}

const defaultPreferences: PreferenceSettings = {
  language: 'English',
  dateFormat: 'DD/MM/YYYY',
  timezone: 'Asia/Dhaka'
}

const roleList = [
  {
    name: 'Administrator',
    description: 'Full system management access',
    access: 'Full Access'
  },
  {
    name: 'Care Staff / Nurse',
    description: 'Resident care and medical activities',
    access: 'Care Access'
  },
  {
    name: 'Kitchen Staff',
    description: 'Meal preparation and distribution',
    access: 'Kitchen Access'
  },
  {
    name: 'Reception',
    description: 'Resident registration and visitor management',
    access: 'Reception Access'
  },
  {
    name: 'Resident',
    description: 'Personal profile and care information',
    access: 'Personal Access'
  },
  {
    name: 'Family / Visitor',
    description: 'Approved resident and visitor information',
    access: 'Limited Access'
  }
]

export default function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>('General')
  const [saved, setSaved] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const [general, setGeneral] =
    useState<GeneralSettings>({ ...defaultGeneral })

  const [profile, setProfile] =
    useState<ProfileSettings>({ ...defaultProfile })

  const [notifications, setNotifications] =
    useState<NotificationSettings>({ ...defaultNotifications })

  const [security, setSecurity] =
    useState<SecuritySettings>({ ...defaultSecurity })

  const [preferences, setPreferences] =
    useState<PreferenceSettings>({ ...defaultPreferences })

  const [passwords, setPasswords] = useState({
    current: '',
    newPassword: '',
    confirm: ''
  })

  const tabs: {
    name: Tab
    icon: typeof SettingsIcon
    description: string
  }[] = [
    {
      name: 'General',
      icon: Building2,
      description: 'Home information'
    },
    {
      name: 'Profile',
      icon: UserRound,
      description: 'Admin account'
    },
    {
      name: 'Users & Roles',
      icon: Users,
      description: 'Staff access'
    },
    {
      name: 'Notifications',
      icon: Bell,
      description: 'Alert preferences'
    },
    {
      name: 'Security',
      icon: ShieldCheck,
      description: 'Account security'
    },
    {
      name: 'Preferences',
      icon: Globe,
      description: 'System preferences'
    }
  ]

  function updateGeneral(
    field: keyof GeneralSettings,
    value: string
  ) {
    setGeneral(previous => ({
      ...previous,
      [field]: value
    }))
    setSaved(false)
  }

  function updateProfile(
    field: keyof ProfileSettings,
    value: string
  ) {
    setProfile(previous => ({
      ...previous,
      [field]: value
    }))
    setSaved(false)
  }

  function updatePreference(
    field: keyof PreferenceSettings,
    value: string
  ) {
    setPreferences(previous => ({
      ...previous,
      [field]: value
    }))
    setSaved(false)
  }

  function toggleNotification(
    field: keyof NotificationSettings
  ) {
    setNotifications(previous => ({
      ...previous,
      [field]: !previous[field]
    }))
    setSaved(false)
  }

  function toggleSecurity(
    field: 'twoFactor' | 'loginAlert'
  ) {
    setSecurity(previous => ({
      ...previous,
      [field]: !previous[field]
    }))
    setSaved(false)
  }

  function showMessage(text: string) {
    setMessage(text)
  }

  function saveSettings() {
    setSaved(true)
    showMessage(
      'Settings saved successfully in this demo session.'
    )
  }

  function resetSettings() {
    const confirmed = window.confirm(
      'Reset all settings to their original demo values?'
    )

    if (!confirmed) return

    setGeneral({ ...defaultGeneral })
    setProfile({ ...defaultProfile })
    setNotifications({ ...defaultNotifications })
    setSecurity({ ...defaultSecurity })
    setPreferences({ ...defaultPreferences })

    setPasswords({
      current: '',
      newPassword: '',
      confirm: ''
    })

    setSaved(false)
    showMessage('Demo settings have been reset.')
  }

  function changePassword() {
    if (
      !passwords.current ||
      !passwords.newPassword ||
      !passwords.confirm
    ) {
      showMessage('Please complete all password fields.')
      return
    }

    if (passwords.newPassword.length < 8) {
      showMessage(
        'New password must contain at least 8 characters.'
      )
      return
    }

    if (passwords.newPassword !== passwords.confirm) {
      showMessage(
        'New password and confirmation do not match.'
      )
      return
    }

    showMessage(
      'Password validation successful. Real password changes require backend authentication.'
    )

    setPasswords({
      current: '',
      newPassword: '',
      confirm: ''
    })
  }

  function changeTab(tab: Tab) {
    setActiveTab(tab)
    setMessage('')
    setSaved(false)
  }

  return (
    <div className="settings-page">

      {/* PAGE HEADER */}

      <div className="settings-heading">
        <div>
          <span className="settings-kicker">
            SYSTEM CONFIGURATION
          </span>

          <h2>Settings Management</h2>

          <p>
            Manage your care home's information, account,
            security and preferences.
          </p>
        </div>

        <div className="settings-heading-icon">
          <SettingsIcon size={25} />
        </div>
      </div>

      {/* SUMMARY */}

      <div className="settings-summary">

        <SummaryCard
          icon={<Building2 />}
          title="Home Information"
          subtitle="Organization settings"
        />

        <SummaryCard
          icon={<UserRound />}
          title="Administrator"
          subtitle="Super Admin account"
        />

        <SummaryCard
          icon={<ShieldCheck />}
          title="Security"
          subtitle="Account protection"
        />

      </div>

      {/* MAIN LAYOUT */}

      <div className="settings-layout">

        {/* NAVIGATION */}

        <aside className="settings-navigation">

          <h3>SETTINGS MENU</h3>

          {tabs.map(tab => {
            const Icon = tab.icon

            return (
              <button
                type="button"
                key={tab.name}
                className={`settings-nav-item ${
                  activeTab === tab.name ? 'active' : ''
                }`}
                onClick={() => changeTab(tab.name)}
              >
                <Icon size={18} />

                <span>
                  <strong>{tab.name}</strong>
                  <small>{tab.description}</small>
                </span>
              </button>
            )
          })}

        </aside>

        {/* CONTENT */}

        <section className="settings-content">

          <div className="settings-content-header">
            <div>
              <span className="settings-kicker">
                CONFIGURATION
              </span>

              <h3>{activeTab} Settings</h3>
            </div>

            <SettingsIcon size={21} />
          </div>

          {/* GENERAL SETTINGS */}

          {activeTab === 'General' && (

            <div className="settings-form">

              <SectionTitle
                icon={<Building2 size={19} />}
                title="Care Home Information"
                subtitle="Basic organization details"
              />

              <div className="settings-fields">

                <Field label="Care Home Name">
                  <input
                    value={general.homeName}
                    onChange={e =>
                      updateGeneral('homeName', e.target.value)
                    }
                    placeholder="Enter home name"
                  />
                </Field>

                <Field label="Official Email">
                  <input
                    type="email"
                    value={general.email}
                    onChange={e =>
                      updateGeneral('email', e.target.value)
                    }
                    placeholder="Enter official email"
                  />
                </Field>

                <Field label="Contact Number">
                  <input
                    value={general.phone}
                    onChange={e =>
                      updateGeneral('phone', e.target.value)
                    }
                    placeholder="Enter phone number"
                  />
                </Field>

                <Field label="Address">
                  <input
                    value={general.address}
                    onChange={e =>
                      updateGeneral('address', e.target.value)
                    }
                    placeholder="Enter address"
                  />
                </Field>

                <Field
                  label="Organization Description"
                  full
                >
                  <textarea
                    rows={4}
                    value={general.description}
                    onChange={e =>
                      updateGeneral('description', e.target.value)
                    }
                    placeholder="Describe your care home"
                  />
                </Field>

              </div>

            </div>
          )}

          {/* PROFILE SETTINGS */}

          {activeTab === 'Profile' && (

            <div className="settings-form">

              <div className="settings-profile-banner">
                <div className="settings-profile-avatar">
                  {profile.name
                    .split(' ')
                    .map(part => part.charAt(0))
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div>
                  <strong>{profile.name}</strong>
                  <span>{profile.designation}</span>
                </div>
              </div>

              <SectionTitle
                icon={<UserRound size={19} />}
                title="Administrator Profile"
                subtitle="Update administrator information"
              />

              <div className="settings-fields">

                <Field label="Full Name">
                  <input
                    value={profile.name}
                    onChange={e =>
                      updateProfile('name', e.target.value)
                    }
                  />
                </Field>

                <Field label="Email Address">
                  <input
                    type="email"
                    value={profile.email}
                    onChange={e =>
                      updateProfile('email', e.target.value)
                    }
                  />
                </Field>

                <Field label="Phone Number">
                  <input
                    value={profile.phone}
                    onChange={e =>
                      updateProfile('phone', e.target.value)
                    }
                  />
                </Field>

                <Field label="Designation">
                  <input
                    value={profile.designation}
                    onChange={e =>
                      updateProfile('designation', e.target.value)
                    }
                  />
                </Field>

              </div>

            </div>
          )}

          {/* USERS AND ROLES */}

          {activeTab === 'Users & Roles' && (

            <div className="settings-form">

              <SectionTitle
                icon={<Users size={19} />}
                title="User Roles & Access"
                subtitle="Overview of the six system roles"
              />

              <div className="settings-role-list">

                {roleList.map(role => (

                  <div
                    className="settings-role-item"
                    key={role.name}
                  >
                    <div className="settings-role-icon">
                      <UserRound size={19} />
                    </div>

                    <div>
                      <strong>{role.name}</strong>
                      <span>{role.description}</span>
                    </div>

                    <span className="settings-role-badge">
                      {role.access}
                    </span>
                  </div>

                ))}

              </div>

              <div className="settings-information">
                <ShieldCheck size={18} />

                <span>
                  Role permissions are currently displayed as
                  an overview. Actual account creation and
                  permission management will be connected
                  to the backend.
                </span>
              </div>

            </div>
          )}

          {/* NOTIFICATIONS */}

          {activeTab === 'Notifications' && (

            <div className="settings-form">

              <SectionTitle
                icon={<Bell size={19} />}
                title="Notification Preferences"
                subtitle="Choose which alerts you want to receive"
              />

              <div className="settings-toggle-list">

                <Toggle
                  title="Email Notifications"
                  description="Receive important updates through email."
                  checked={notifications.email}
                  onChange={() => toggleNotification('email')}
                />

                <Toggle
                  title="System Notifications"
                  description="Receive notifications inside the application."
                  checked={notifications.system}
                  onChange={() => toggleNotification('system')}
                />

                <Toggle
                  title="Admission Notifications"
                  description="Get alerts about new resident applications."
                  checked={notifications.admissions}
                  onChange={() => toggleNotification('admissions')}
                />

                <Toggle
                  title="Emergency Alerts"
                  description="Receive alerts about emergency incidents."
                  checked={notifications.emergency}
                  onChange={() => toggleNotification('emergency')}
                />

                <Toggle
                  title="Medicine Reminders"
                  description="Receive reminders for medicine schedules."
                  checked={notifications.medicine}
                  onChange={() => toggleNotification('medicine')}
                />

                <Toggle
                  title="Staff Notifications"
                  description="Receive staff attendance and duty updates."
                  checked={notifications.staff}
                  onChange={() => toggleNotification('staff')}
                />

              </div>

            </div>
          )}

          {/* SECURITY */}

          {activeTab === 'Security' && (

            <div className="settings-form">

              <SectionTitle
                icon={<LockKeyhole size={19} />}
                title="Security & Password"
                subtitle="Manage account protection preferences"
              />

              <div className="settings-toggle-list">

                <Toggle
                  title="Two-Factor Authentication"
                  description="Enable an additional verification step for login."
                  checked={security.twoFactor}
                  onChange={() => toggleSecurity('twoFactor')}
                />

                <Toggle
                  title="Login Alerts"
                  description="Receive notifications about account login activity."
                  checked={security.loginAlert}
                  onChange={() => toggleSecurity('loginAlert')}
                />

              </div>

              <Field label="Session Timeout">
                <select
                  value={security.sessionTimeout}
                  onChange={e => {
                    setSecurity(previous => ({
                      ...previous,
                      sessionTimeout: e.target.value
                    }))
                    setSaved(false)
                  }}
                >
                  <option value="15">15 Minutes</option>
                  <option value="30">30 Minutes</option>
                  <option value="60">60 Minutes</option>
                  <option value="120">2 Hours</option>
                </select>
              </Field>

              <div className="settings-divider" />

              <SectionTitle
                icon={<KeyRound size={19} />}
                title="Change Password"
                subtitle="Set a new administrator password"
              />

              <div className="settings-fields">

                <Field label="Current Password">
                  <div className="settings-password-input">

                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwords.current}
                      onChange={e =>
                        setPasswords(previous => ({
                          ...previous,
                          current: e.target.value
                        }))
                      }
                      placeholder="Enter current password"
                    />

                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() =>
                        setShowPassword(previous => !previous)
                      }
                    >
                      {showPassword
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}
                    </button>

                  </div>
                </Field>

                <Field label="New Password">
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={e =>
                      setPasswords(previous => ({
                        ...previous,
                        newPassword: e.target.value
                      }))
                    }
                    placeholder="Minimum 8 characters"
                  />
                </Field>

                <Field label="Confirm New Password">
                  <input
                    type="password"
                    value={passwords.confirm}
                    onChange={e =>
                      setPasswords(previous => ({
                        ...previous,
                        confirm: e.target.value
                      }))
                    }
                    placeholder="Confirm new password"
                  />
                </Field>

              </div>

              <button
                type="button"
                className="settings-secondary-button"
                onClick={changePassword}
              >
                <KeyRound size={16} />
                Validate Password Change
              </button>

            </div>
          )}

          {/* PREFERENCES */}

          {activeTab === 'Preferences' && (

            <div className="settings-form">

              <SectionTitle
                icon={<Globe size={19} />}
                title="System Preferences"
                subtitle="Customize application preferences"
              />

              <div className="settings-fields">

                <Field label="Application Language">
                  <select
                    value={preferences.language}
                    onChange={e =>
                      updatePreference('language', e.target.value)
                    }
                  >
                    <option value="English">English</option>
                    <option value="বাংলা">বাংলা</option>
                  </select>
                </Field>

                <Field label="Date Format">
                  <select
                    value={preferences.dateFormat}
                    onChange={e =>
                      updatePreference('dateFormat', e.target.value)
                    }
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </Field>

                <Field label="Time Zone">
                  <select
                    value={preferences.timezone}
                    onChange={e =>
                      updatePreference('timezone', e.target.value)
                    }
                  >
                    <option value="Asia/Dhaka">Asia/Dhaka</option>
                    <option value="Asia/Kolkata">Asia/Kolkata</option>
                    <option value="Asia/Seoul">Asia/Seoul</option>
                    <option value="UTC">UTC</option>
                  </select>
                </Field>

              </div>

              <div className="settings-information">
                <Clock size={18} />

                <span>
                  Language, date and timezone selections are
                  currently frontend preferences and are
                  not yet applied globally.
                </span>
              </div>

            </div>
          )}

          {/* MESSAGE */}

          {message && (
            <div className="settings-message">
              <CheckCircle2 size={17} />
              <span>{message}</span>
            </div>
          )}

          {/* ACTION BUTTONS */}

          {activeTab !== 'Users & Roles' && (

            <div className="settings-actions">

              <button
                type="button"
                className="settings-reset-button"
                onClick={resetSettings}
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                type="button"
                className="settings-save-button"
                onClick={saveSettings}
              >
                <Save size={16} />
                {saved ? 'Saved Successfully' : 'Save Changes'}
              </button>

            </div>
          )}

        </section>

      </div>

      {/* FOOTER NOTE */}

      <div className="settings-demo-note">
        <ShieldCheck size={16} />

        <span>
          Frontend demonstration only. Real account, password
          and security changes require backend authentication.
        </span>
      </div>

    </div>
  )
}

/* REUSABLE COMPONENTS */

function SummaryCard({
  icon,
  title,
  subtitle
}: {
  icon: ReactNode
  title: string
  subtitle: string
}) {
  return (
    <div className="settings-summary-card">
      <div className="settings-summary-icon">
        {icon}
      </div>

      <div>
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
    </div>
  )
}

function SectionTitle({
  icon,
  title,
  subtitle
}: {
  icon: ReactNode
  title: string
  subtitle: string
}) {
  return (
    <div className="settings-section-title">
      {icon}

      <div>
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
  full = false
}: {
  label: string
  children: ReactNode
  full?: boolean
}) {
  return (
    <label
      className={`settings-field ${full ? 'full' : ''}`}
    >
      <span>{label}</span>
      {children}
    </label>
  )
}

function Toggle({
  title,
  description,
  checked,
  onChange
}: {
  title: string
  description: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <div className="settings-toggle-row">

      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`settings-switch ${checked ? 'on' : ''}`}
        onClick={onChange}
      >
        <span />
      </button>

    </div>
  )
}
