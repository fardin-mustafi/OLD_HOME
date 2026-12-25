import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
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
  ShieldCheck,
  KeyRound,
  CheckCircle2
} from 'lucide-react'

import { receptionDemoProfile } from './receptionData'
import './ReceptionProfile.css'

export default function ReceptionProfile() {
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const handlePasswordChange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (passwordForm.newPassword.length < 8) {
      window.alert('New password must contain at least 8 characters.')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      window.alert('New password and confirm password do not match.')
      return
    }

    window.alert('Password changes require backend authentication. No password was changed.')
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setShowPasswordForm(false)
  }

  const cancelPasswordChange = () => {
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setShowPasswordForm(false)
  }

  return (
    <div className="reception-profile-page">
      <div className="reception-profile-heading">
        <div>
          <span className="reception-kicker">ACCOUNT MANAGEMENT</span>
          <h2>My Profile</h2>
          <p>View your staff information and manage account security.</p>
        </div>
      </div>

      <section className="reception-profile-banner">
        <div className="reception-profile-avatar">{receptionDemoProfile.name.charAt(0).toUpperCase()}</div>
        <div className="reception-profile-banner-info">
          <h3>{receptionDemoProfile.name}</h3>
          <p>{receptionDemoProfile.role}</p>
          <span className="reception-employee-tag"><Briefcase size={14} />Employee ID: {receptionDemoProfile.employeeId}</span>
        </div>
        <div className="reception-profile-verified"><ShieldCheck size={16} />Staff Profile</div>
      </section>

      <section className="reception-profile-card">
        <div className="reception-profile-section-heading">
          <div><h3>Personal Information</h3><p>Your contact and employment information.</p></div>
          <UserRound size={21} />
        </div>
        <div className="reception-profile-info-grid">
          <ProfileInfo icon={<UserRound />} label="Full Name" value={receptionDemoProfile.name} />
          <ProfileInfo icon={<Mail />} label="Email Address" value={receptionDemoProfile.email} />
          <ProfileInfo icon={<Phone />} label="Phone Number" value={receptionDemoProfile.phone} />
          <ProfileInfo icon={<Briefcase />} label="Employee ID" value={receptionDemoProfile.employeeId} />
          <ProfileInfo icon={<Briefcase />} label="Designation" value={receptionDemoProfile.role} />
          <ProfileInfo icon={<ShieldCheck />} label="Department" value={receptionDemoProfile.department} />
          <ProfileInfo icon={<CalendarDays />} label="Joining Date" value={receptionDemoProfile.joiningDate} />
          <ProfileInfo icon={<MapPin />} label="Address" value={receptionDemoProfile.address} />
        </div>
      </section>

      <section className="reception-profile-card reception-security-card">
        <div className="reception-profile-section-heading">
          <div><h3>Account Security</h3><p>Manage your password and account protection.</p></div>
          <ShieldCheck size={22} />
        </div>
        <div className="reception-security-row">
          <div className="reception-security-icon"><KeyRound size={22} /></div>
          <div className="reception-security-info"><strong>Password</strong><span>Change your account password regularly.</span></div>
          <button type="button" className="reception-password-button" onClick={() => setShowPasswordForm(open => !open)}>
            <Lock size={15} />Change Password
          </button>
        </div>

        {showPasswordForm && (
          <form className="reception-password-form" onSubmit={handlePasswordChange}>
            <h4>Change Your Password</h4>
            <PasswordField
              label="Current Password"
              placeholder="Enter current password"
              value={passwordForm.currentPassword}
              visible={showCurrent}
              onToggle={() => setShowCurrent(value => !value)}
              onChange={value => setPasswordForm(previous => ({ ...previous, currentPassword: value }))}
            />
            <PasswordField
              label="New Password"
              placeholder="Enter new password"
              value={passwordForm.newPassword}
              visible={showNew}
              onToggle={() => setShowNew(value => !value)}
              onChange={value => setPasswordForm(previous => ({ ...previous, newPassword: value }))}
              minLength={8}
            />
            <PasswordField
              label="Confirm New Password"
              placeholder="Confirm new password"
              value={passwordForm.confirmPassword}
              visible={showConfirm}
              onToggle={() => setShowConfirm(value => !value)}
              onChange={value => setPasswordForm(previous => ({ ...previous, confirmPassword: value }))}
            />
            <div className="reception-password-actions">
              <button type="button" className="reception-password-cancel" onClick={cancelPasswordChange}>Cancel</button>
              <button type="submit" className="reception-password-save"><CheckCircle2 size={16} />Update Password</button>
            </div>
          </form>
        )}

        <div className="reception-security-note"><ShieldCheck size={16} />Never share your password. Actual password changes require backend authentication.</div>
      </section>
    </div>
  )
}

function ProfileInfo({ icon, label, value }: { icon: ReactNode, label: string, value: string }) {
  return (
    <div className="reception-profile-info-item">
      <div className="reception-profile-info-icon">{icon}</div>
      <div><span>{label}</span><strong>{value || 'Not provided'}</strong></div>
    </div>
  )
}

function PasswordField({
  label,
  placeholder,
  value,
  visible,
  onToggle,
  onChange,
  minLength
}: {
  label: string
  placeholder: string
  value: string
  visible: boolean
  onToggle: () => void
  onChange: (value: string) => void
  minLength?: number
}) {
  return (
    <label className="reception-password-label">
      {label}
      <span className="reception-password-input">
        <input
          required
          minLength={minLength}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={label === 'Current Password' ? 'current-password' : 'new-password'}
        />
        <button type="button" onClick={onToggle} aria-label={`Toggle ${label.toLowerCase()} visibility`}>
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  )
}
