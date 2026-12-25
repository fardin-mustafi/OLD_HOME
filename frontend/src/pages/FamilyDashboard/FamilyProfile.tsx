import { useState, type FormEvent } from 'react'
import { KeyRound, UserRound } from 'lucide-react'
import { familyDemoProfile } from './familyDemoProfile'
import './FamilyProfile.css'

export default function FamilyProfile() {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submitPasswordChange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setError('')
    if (newPassword.length < 8) {
      setError('Use at least 8 characters for the new password.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    setMessage('This demo does not connect to an account, so no password was changed.')
    setNewPassword('')
    setConfirmPassword('')
  }

  return (
    <div className="family-profile-page">
      <div className="family-page-intro">
        <div><span className="family-eyebrow">ACCOUNT</span><h2>My profile</h2><p>Your family contact and linked resident details.</p></div>
      </div>
      <section className="family-profile-card">
        <div className="family-profile-heading"><span className="family-profile-icon"><UserRound size={20} /></span><div><h3>Family member</h3><p>Demo profile for the Family Portal</p></div></div>
        <div className="family-profile-grid">
          <label>Full name<input value={familyDemoProfile.name} readOnly /></label>
          <label>Email address<input value={familyDemoProfile.email} readOnly /></label>
          <label>Phone number<input value={familyDemoProfile.phone} readOnly /></label>
          <label>Relationship<input value={familyDemoProfile.relationship} readOnly /></label>
          <label>Linked resident<input value={familyDemoProfile.resident} readOnly /></label>
          <label>Resident room<input value={familyDemoProfile.residentRoom} readOnly /></label>
        </div>
      </section>
      <section className="family-profile-card family-password-card">
        <div className="family-profile-heading"><span className="family-profile-icon"><KeyRound size={20} /></span><div><h3>Change password</h3><p>Credential changes are unavailable in this frontend-only demo.</p></div></div>
        <form className="family-password-form" onSubmit={submitPasswordChange}>
          <div className="family-profile-grid family-password-grid">
            <label>New password<input type="password" autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} minLength={8} required /></label>
            <label>Confirm new password<input type="password" autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} minLength={8} required /></label>
          </div>
          {error && <p className="family-profile-error" role="alert">{error}</p>}
          {message && <p className="family-profile-message" role="status">{message}</p>}
          <button type="submit" className="family-primary-button">Check password details</button>
        </form>
      </section>
    </div>
  )
}
