import { useState, type FormEvent, type ReactNode } from 'react'
import {
  UserRound,
  Mail,
  Phone,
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

import { residentDemoProfile } from './residentDemoData'
import {
  readResidentContact,
  saveResidentContact,
  type ResidentContact
} from './residentStorage'
import './ProfilePage.css'

export default function ProfilePage() {
  const [contact, setContact] = useState<ResidentContact>(readResidentContact)
  const [form, setForm] = useState<ResidentContact>({ ...contact })
  const [editing, setEditing] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [profileMessage, setProfileMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      saveResidentContact(form)
      setContact({ ...form })
      setEditing(false)
      setProfileMessage('Profile contact and email details saved.')
    } catch (error) {
      console.error('Unable to save the resident emergency contact.', error)
      setProfileMessage('Contact details could not be saved. Please try again.')
    }
  }

  const handlePasswordChange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')
    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must contain at least 8 characters.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }
    setPasswordMessage('Password changes need secure backend authentication. No password was changed or saved.')
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  const cancelPasswordChange = () => {
    setShowPasswordForm(false)
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordMessage('')
    setPasswordError('')
  }

  return (
    <div className="resident-profile-page">
      <div className="resident-profile-heading">
        <div>
          <span className="resident-profile-kicker">ACCOUNT MANAGEMENT</span>
          <h2>My Profile</h2>
          <p>View your resident information, email and emergency contact.</p>
        </div>
        {!editing && (
          <button type="button" className="resident-profile-edit-button" onClick={() => { setForm({ ...contact }); setProfileMessage(''); setEditing(true) }}>
            <Pencil size={17} />Edit Profile
          </button>
        )}
      </div>

      <section className="resident-profile-banner">
        <div className="resident-profile-avatar">{residentDemoProfile.name.charAt(0).toUpperCase()}</div>
        <div className="resident-profile-banner-info">
          <h3>{residentDemoProfile.name}</h3>
          <p>Resident · Room {residentDemoProfile.room}</p>
          <div className="resident-profile-id"><UserRound size={14} />Resident ID: {residentDemoProfile.id}</div>
        </div>
        <div className="resident-profile-verified"><ShieldCheck size={17} />Resident Profile</div>
      </section>

      <section className="resident-profile-card">
        <div className="resident-profile-section-heading">
          <div><h3>Personal Information</h3><p>Your resident details and emergency contact information.</p></div>
          <UserRound size={21} />
        </div>

        {editing ? (
          <form onSubmit={handleSaveProfile}>
            <div className="resident-profile-form-grid">
              <label>Full Name<input value={residentDemoProfile.name} disabled /></label>
              <label>Email Address<input required type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label>
              <label>Resident ID<input value={residentDemoProfile.id} disabled /></label>
              <label>Age<input value={`${residentDemoProfile.age} years`} disabled /></label>
              <label>Room<input value={residentDemoProfile.room} disabled /></label>
              <label>Care Status<input value={residentDemoProfile.status} disabled /></label>
              <label>Emergency Contact Name<input required value={form.emergencyContactName} onChange={event => setForm({ ...form, emergencyContactName: event.target.value })} /></label>
              <label>Relationship<input required value={form.emergencyContactRelationship} onChange={event => setForm({ ...form, emergencyContactRelationship: event.target.value })} /></label>
              <label>Emergency Contact Phone<input required type="tel" value={form.emergencyContactPhone} onChange={event => setForm({ ...form, emergencyContactPhone: event.target.value })} /></label>
            </div>
            <p className="resident-profile-readonly-note">Resident name, room and care details are managed by staff.</p>
            <div className="resident-profile-actions">
              <button type="button" className="resident-profile-cancel-button" onClick={() => { setForm({ ...contact }); setEditing(false); setProfileMessage('') }}><X size={16} />Cancel</button>
              <button type="submit" className="resident-profile-save-button"><Save size={16} />Save Changes</button>
            </div>
          </form>
        ) : (
          <div className="resident-profile-info-grid">
            <ProfileInfo icon={<UserRound />} label="Full Name" value={residentDemoProfile.name} />
            <ProfileInfo icon={<Mail />} label="Email Address" value={contact.email} />
            <ProfileInfo icon={<CalendarDays />} label="Age" value={`${residentDemoProfile.age} years`} />
            <ProfileInfo icon={<MapPin />} label="Room" value={residentDemoProfile.room} />
            <ProfileInfo icon={<ShieldCheck />} label="Care Status" value={residentDemoProfile.status} />
            <ProfileInfo icon={<UserRound />} label="Emergency Contact" value={contact.emergencyContactName} />
            <ProfileInfo icon={<ShieldCheck />} label="Relationship" value={contact.emergencyContactRelationship} />
            <ProfileInfo icon={<Phone />} label="Contact Phone" value={contact.emergencyContactPhone} />
          </div>
        )}
        {profileMessage && <p className="resident-profile-message" role="status">{profileMessage}</p>}
      </section>

      <section className="resident-profile-card resident-profile-security-card">
        <div className="resident-profile-section-heading">
          <div><h3>Account Security</h3><p>Manage your password and account protection.</p></div>
          <ShieldCheck size={22} />
        </div>
        <div className="resident-profile-security-row">
          <div className="resident-profile-security-icon"><KeyRound size={22} /></div>
          <div className="resident-profile-security-info"><strong>Password</strong><span>Change your account password securely.</span></div>
          <button type="button" className="resident-profile-password-button" onClick={() => { setShowPasswordForm(open => !open); setPasswordMessage(''); setPasswordError('') }}>
            <Lock size={15} />Change Password
          </button>
        </div>

        {showPasswordForm && (
          <form className="resident-profile-password-form" onSubmit={handlePasswordChange}>
            <h4>Change Your Password</h4>
            <label>Current Password
              <div className="resident-profile-password-input">
                <input required type={showCurrent ? 'text' : 'password'} value={passwordForm.currentPassword} onChange={event => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} placeholder="Enter current password" />
                <button type="button" aria-label="Toggle current password visibility" onClick={() => setShowCurrent(open => !open)}>{showCurrent ? <EyeOff /> : <Eye />}</button>
              </div>
            </label>
            <label>New Password
              <div className="resident-profile-password-input">
                <input required minLength={8} type={showNew ? 'text' : 'password'} value={passwordForm.newPassword} onChange={event => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} placeholder="Enter new password" />
                <button type="button" aria-label="Toggle new password visibility" onClick={() => setShowNew(open => !open)}>{showNew ? <EyeOff /> : <Eye />}</button>
              </div>
            </label>
            <label>Confirm New Password
              <div className="resident-profile-password-input">
                <input required type={showConfirm ? 'text' : 'password'} value={passwordForm.confirmPassword} onChange={event => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} placeholder="Confirm new password" />
                <button type="button" aria-label="Toggle confirm password visibility" onClick={() => setShowConfirm(open => !open)}>{showConfirm ? <EyeOff /> : <Eye />}</button>
              </div>
            </label>
            {passwordError && <p className="resident-profile-password-error" role="alert">{passwordError}</p>}
            {passwordMessage && <p className="resident-profile-password-message" role="status">{passwordMessage}</p>}
            <div className="resident-profile-actions">
              <button type="button" className="resident-profile-cancel-button" onClick={cancelPasswordChange}>Cancel</button>
              <button type="submit" className="resident-profile-save-button"><CheckCircle2 size={16} />Update Password</button>
            </div>
          </form>
        )}
        <div className="resident-profile-security-note"><ShieldCheck size={16} />Your password is never stored in this frontend demo.</div>
      </section>

      <section className="resident-profile-contact-shortcut">
        <div><Phone size={19} /><span>Emergency contact</span><strong>{contact.emergencyContactName} · {contact.emergencyContactPhone}</strong></div>
        <a href={`tel:${contact.emergencyContactPhone}`}>Call Contact</a>
      </section>
    </div>
  )
}

function ProfileInfo({ icon, label, value }: { icon: ReactNode, label: string, value: string }) {
  return (
    <div className="resident-profile-info-item">
      <div className="resident-profile-info-icon">{icon}</div>
      <div><span>{label}</span><strong>{value || 'Not provided'}</strong></div>
    </div>
  )
}
