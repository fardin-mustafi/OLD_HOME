
import { useState, type FormEvent } from 'react'

import {
  UserRound,
  Mail,
  Phone,
  Briefcase,
  CalendarDays,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  Pencil,
  Save,
  X,
  ShieldCheck,
  KeyRound,
  CheckCircle2
} from 'lucide-react'

import './NurseProfile.css'

// ======================================
// TYPES
// ======================================

interface NurseInfo {
  name: string
  email: string
  phone: string
  employeeId: string
  designation: string
  department: string
  joiningDate: string
  address: string
}

// ======================================
// DEFAULT PROFILE
// ======================================

const defaultProfile: NurseInfo = {
  name: 'Nurse Sarah Ahmed',
  email: 'sarah@oldhome.com',
  phone: '01712345678',
  employeeId: 'NUR-001',
  designation: 'Registered Nurse',
  department: 'Nursing Care',
  joiningDate: '2025-01-15',
  address: 'Dhaka, Bangladesh'
}

// ======================================
// MAIN COMPONENT
// ======================================

export default function NurseProfile() {

  const [profile, setProfile] = useState<NurseInfo>(() => {
    try {
      const saved = localStorage.getItem('oldhome_nurse_profile')
      return saved
        ? { ...defaultProfile, ...JSON.parse(saved) }
        : defaultProfile
    } catch {
      return defaultProfile
    }
  })

  const [editing, setEditing] = useState(false)

  const [form, setForm] = useState({ ...profile })

  const [showPasswordForm, setShowPasswordForm] = useState(false)

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // ======================================
  // EDIT PROFILE
  // ======================================

  const handleEdit = () => {
    setForm({ ...profile })
    setEditing(true)
  }

  // ======================================
  // SAVE PROFILE
  // ======================================

  const handleSaveProfile = (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault()

    const updatedProfile = { ...form }

    setProfile(updatedProfile)

    localStorage.setItem(
      'oldhome_nurse_profile',
      JSON.stringify(updatedProfile)
    )

    setEditing(false)

    alert('Profile updated successfully!')

  }

  // ======================================
  // CANCEL EDIT
  // ======================================

  const handleCancelEdit = () => {
    setForm({ ...profile })
    setEditing(false)
  }

  // ======================================
  // PASSWORD CHANGE
  // ======================================

  const handlePasswordChange = (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault()

    if (passwordForm.newPassword.length < 8) {
      alert('New password must contain at least 8 characters.')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New password and confirm password do not match.')
      return
    }

    // Demo only: localStorage is not secure authentication storage.
    const savedPassword = localStorage.getItem(
      'oldhome_nurse_demo_password'
    )

    if (!savedPassword) {
      alert(
        'Password change requires backend authentication. Connect the backend before changing your real password.'
      )
      return
    }

    if (savedPassword !== passwordForm.currentPassword) {
      alert('Current password is incorrect.')
      return
    }

    localStorage.setItem(
      'oldhome_nurse_demo_password',
      passwordForm.newPassword
    )

    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })

    setShowPasswordForm(false)

    alert('Demo password updated successfully!')

  }

  // ======================================
  // PROFILE UI
  // ======================================

  return (

    <div className="np-page">

      {/* HEADER */}

      <div className="np-heading">

        <div>
          <span className="np-kicker">
            ACCOUNT MANAGEMENT
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and account security.
          </p>
        </div>

        {!editing && (
          <button
            className="np-edit-button"
            onClick={handleEdit}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}

      </div>

      {/* PROFILE BANNER */}

      <section className="np-profile-banner">

        <div className="np-avatar">
          {profile.name.charAt(0).toUpperCase()}
        </div>

        <div className="np-banner-info">

          <h2>{profile.name}</h2>

          <p>{profile.designation}</p>

          <div className="np-employee-tag">
            <Briefcase size={14} />
            Employee ID: {profile.employeeId}
          </div>

        </div>

        <div className="np-verified">
          <ShieldCheck size={17} />
          Staff Profile
        </div>

      </section>

      {/* PERSONAL INFORMATION */}

      <section className="np-card">

        <div className="np-section-heading">

          <div>
            <h3>Personal Information</h3>
            <p>Your basic contact and employment information.</p>
          </div>

          <UserRound size={21} />

        </div>

        {editing ? (

          <form onSubmit={handleSaveProfile}>

            <div className="np-form-grid">

              <label>
                Full Name
                <input
                  required
                  value={form.name}
                  onChange={e =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={e =>
                    setForm({ ...form, email: e.target.value })
                  }
                />
              </label>

              <label>
                Phone Number
                <input
                  required
                  value={form.phone}
                  onChange={e =>
                    setForm({ ...form, phone: e.target.value })
                  }
                />
              </label>

              <label>
                Employee ID
                <input
                  value={form.employeeId}
                  disabled
                />
              </label>

              <label>
                Designation
                <input
                  value={form.designation}
                  disabled
                />
              </label>

              <label>
                Department
                <input
                  value={form.department}
                  disabled
                />
              </label>

              <label>
                Joining Date
                <input
                  type="date"
                  value={form.joiningDate}
                  disabled
                />
              </label>

              <label className="np-full-field">
                Address
                <input
                  value={form.address}
                  onChange={e =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </label>

            </div>

            <div className="np-form-actions">

              <button
                type="button"
                className="np-cancel-button"
                onClick={handleCancelEdit}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="np-save-button"
              >
                <Save size={16} />
                Save Changes
              </button>

            </div>

          </form>

        ) : (

          <div className="np-info-grid">

            <Info
              icon={<UserRound />}
              label="Full Name"
              value={profile.name}
            />

            <Info
              icon={<Mail />}
              label="Email Address"
              value={profile.email}
            />

            <Info
              icon={<Phone />}
              label="Phone Number"
              value={profile.phone}
            />

            <Info
              icon={<Briefcase />}
              label="Employee ID"
              value={profile.employeeId}
            />

            <Info
              icon={<Briefcase />}
              label="Designation"
              value={profile.designation}
            />

            <Info
              icon={<ShieldCheck />}
              label="Department"
              value={profile.department}
            />

            <Info
              icon={<CalendarDays />}
              label="Joining Date"
              value={profile.joiningDate}
            />

            <Info
              icon={<MapPin />}
              label="Address"
              value={profile.address}
            />

          </div>

        )}

      </section>

      {/* SECURITY SECTION */}

      <section className="np-card np-security-card">

        <div className="np-section-heading">

          <div>
            <h3>Account Security</h3>
            <p>Manage your password and account protection.</p>
          </div>

          <ShieldCheck size={22} />

        </div>

        <div className="np-security-row">

          <div className="np-security-icon">
            <KeyRound size={22} />
          </div>

          <div className="np-security-info">
            <strong>Password</strong>
            <span>Change your account password regularly.</span>
          </div>

          <button
            className="np-password-button"
            onClick={() => setShowPasswordForm(!showPasswordForm)}
          >
            <Lock size={15} />
            Change Password
          </button>

        </div>

        {showPasswordForm && (

          <form
            className="np-password-form"
            onSubmit={handlePasswordChange}
          >

            <h4>Change Your Password</h4>

            <label>
              Current Password

              <div className="np-password-input">

                <input
                  required
                  type={showCurrent ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={e =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value
                    })
                  }
                  placeholder="Enter current password"
                />

                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  aria-label="Toggle current password visibility"
                >
                  {showCurrent ? <EyeOff /> : <Eye />}
                </button>

              </div>
            </label>

            <label>
              New Password

              <div className="np-password-input">

                <input
                  required
                  minLength={8}
                  type={showNew ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={e =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value
                    })
                  }
                  placeholder="Enter new password"
                />

                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  aria-label="Toggle new password visibility"
                >
                  {showNew ? <EyeOff /> : <Eye />}
                </button>

              </div>
            </label>

            <label>
              Confirm New Password

              <div className="np-password-input">

                <input
                  required
                  type={showConfirm ? 'text' : 'password'}
                  value={passwordForm.confirmPassword}
                  onChange={e =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value
                    })
                  }
                  placeholder="Confirm new password"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff /> : <Eye />}
                </button>

              </div>
            </label>

            <div className="np-password-actions">

              <button
                type="button"
                className="np-cancel-button"
                onClick={() => {
                  setShowPasswordForm(false)
                  setPasswordForm({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                  })
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="np-save-button"
              >
                <CheckCircle2 size={16} />
                Update Password
              </button>

            </div>

          </form>

        )}

        <div className="np-security-note">
          <ShieldCheck size={16} />
          Your account security is important. Never share your password.
        </div>

      </section>

    </div>

  )

}

// ======================================
// INFORMATION COMPONENT
// ======================================

function Info({
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {

  return (

    <div className="np-info-item">

      <div className="np-info-icon">
        {icon}
      </div>

      <div>
        <span>{label}</span>
        <strong>{value || 'Not provided'}</strong>
      </div>

    </div>

  )

}
