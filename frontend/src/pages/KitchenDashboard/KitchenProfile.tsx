import { useState, type FormEvent } from 'react'
import { UserRound, Eye, EyeOff, ShieldCheck, Save, KeyRound } from 'lucide-react'
import KitchenModal from './KitchenModal'
import './KitchenProfile.css'

export default function KitchenProfile() {
  const [showForm, setShowForm] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' })

  const submitPassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (passwordForm.next.length < 8) {
      setMessage('New password must contain at least 8 characters.')
      return
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setMessage('New password and confirmation do not match.')
      return
    }
    setMessage('The fields are valid. Connect backend authentication to securely save the new password.')
  }

  const closePasswordForm = () => {
    setShowForm(false)
    setMessage('')
    setPasswordForm({ current: '', next: '', confirm: '' })
  }

  return (
    <div className="kg-profile">
      <div className="kg-heading"><div><span>ACCOUNT MANAGEMENT</span><h1>My Profile</h1><p>Manage your kitchen account and security.</p></div></div>
      <section className="kg-banner">
        <div className="kg-avatar">K</div>
        <div><h2>Kitchen Manager</h2><p>Kitchen Operations</p><b>KIT-001</b></div>
        <strong><ShieldCheck size={16}/>Staff Profile</strong>
      </section>
      <section className="kg-card">
        <div className="kg-card-head"><div><h3>Personal Information</h3><p>Your account details.</p></div><UserRound size={21}/></div>
        <div className="kg-info-grid">
          <div><span>Full Name</span><strong>Kitchen Manager</strong></div>
          <div><span>Email</span><strong>kitchen@oldhome.com</strong></div>
          <div><span>Department</span><strong>Kitchen Management</strong></div>
          <div><span>Employee ID</span><strong>KIT-001</strong></div>
        </div>
      </section>
      <section className="kg-card">
        <div className="kg-card-head"><div><h3>Account Security</h3><p>Change your account password.</p></div><KeyRound size={21}/></div>
        <div className="kg-password-row">
          <div><strong>Password</strong><span>Use a unique password for your account.</span></div>
          <button type="button" className="kg-password-button" onClick={() => setShowForm(true)}>Change Password</button>
        </div>
      </section>
      {showForm && (
        <KitchenModal title="Change Password" section="ACCOUNT SECURITY" onClose={closePasswordForm}>
          <form onSubmit={submitPassword}>
            <div className="km-form-grid">
              {(['current', 'next', 'confirm'] as const).map(field => (
                <label key={field} className={field === 'confirm' ? 'km-full-field' : ''}>
                  {field === 'current' ? 'Current Password *' : field === 'next' ? 'New Password *' : 'Confirm New Password *'}
                  <div className="kg-password-input">
                    <input
                      required
                      minLength={field === 'next' ? 8 : undefined}
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm[field]}
                      onChange={event => setPasswordForm({ ...passwordForm, [field]: event.target.value })}
                      placeholder="Enter password"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}
                    </button>
                  </div>
                </label>
              ))}
            </div>
            {message && <p className="kg-feedback" role="status">{message}</p>}
            <div className="km-modal-actions">
              <button type="button" className="km-cancel" onClick={closePasswordForm}>Cancel</button>
              <button type="submit" className="km-submit"><Save size={16}/>Update Password</button>
            </div>
          </form>
        </KitchenModal>
      )}
    </div>
  )
}
