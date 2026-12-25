
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Signup.css'
import {
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight
} from 'lucide-react'

import Logo from '../../components/Logo'

interface SignupForm {
  name: string
  email: string
  phone: string
  resident: string
  password: string
  confirmPassword: string
}

interface FamilyRequest {
  id: number
  name: string
  email: string
  phone: string
  resident: string
  status: 'Pending'
}

export default function Signup() {
  const navigate = useNavigate()

  const [form, setForm] = useState<SignupForm>({
    name: '',
    email: '',
    phone: '',
    resident: '',
    password: '',
    confirmPassword: ''
  })

  const update = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSignup = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (form.password.length < 6) {
      alert('Password must be at least 6 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    try {
      const existingRequests: FamilyRequest[] = JSON.parse(
        localStorage.getItem('familyRequests') || '[]'
      )

      const existingEmail = existingRequests.some(
        request =>
          request.email.toLowerCase() === form.email.trim().toLowerCase()
      )

      if (existingEmail) {
        alert('A registration request with this email already exists.')
        return
      }

      const newRequest: FamilyRequest = {
        id: Date.now(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        resident: form.resident.trim(),
        status: 'Pending'
      }

      existingRequests.push(newRequest)

      localStorage.setItem(
        'familyRequests',
        JSON.stringify(existingRequests)
      )

      alert('Registration submitted successfully!')

      navigate('/pending-approval')

    } catch (error) {
      console.error('Signup error:', error)
      alert('Unable to submit registration. Please try again.')
    }
  }

  return (
    <div className="auth-page">

      {/* LEFT VISUAL SECTION */}

      <section className="auth-visual">

        <Logo />

        <div className="visual-content">

          <span className="eyebrow">
            FAMILY CONNECTION
          </span>

          <h1>
            Stay connected with the people you love.
          </h1>

          <p>
            Request access to your loved one's care updates
            and visit coordination.
          </p>

        </div>

        <span className="copyright">
          © 2026 OLD HOME Management System
        </span>

      </section>

      {/* RIGHT SIGNUP SECTION */}

      <section className="auth-form-section">

        <div className="auth-card signup-card">

          <div className="mobile-brand">
            <Logo />
          </div>

          <span className="form-label">
            FAMILY REGISTRATION
          </span>

          <h2>Create your account</h2>

          <p className="form-description">
            Your registration will be reviewed by an administrator.
          </p>

          <form onSubmit={handleSignup}>

            {/* FULL NAME */}

            <label htmlFor="signup-name">
              Full Name
            </label>

            <div className="input-wrap">
              <User size={19} />

              <input
                id="signup-name"
                type="text"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={update}
                autoComplete="name"
                required
              />
            </div>

            {/* EMAIL */}

            <label htmlFor="signup-email">
              Email Address
            </label>

            <div className="input-wrap">
              <Mail size={19} />

              <input
                id="signup-email"
                type="email"
                name="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={update}
                autoComplete="email"
                required
              />
            </div>

            {/* PHONE */}

            <label htmlFor="signup-phone">
              Phone Number
            </label>

            <div className="input-wrap">
              <Phone size={19} />

              <input
                id="signup-phone"
                type="tel"
                name="phone"
                placeholder="Your phone number"
                value={form.phone}
                onChange={update}
                autoComplete="tel"
                required
              />
            </div>

            {/* RESIDENT NAME */}

            <label htmlFor="signup-resident">
              Resident's Name
            </label>

            <div className="input-wrap">
              <User size={19} />

              <input
                id="signup-resident"
                type="text"
                name="resident"
                placeholder="Name of your family member"
                value={form.resident}
                onChange={update}
                required
              />
            </div>

            {/* PASSWORD */}

            <label htmlFor="signup-password">
              Password
            </label>

            <div className="input-wrap">
              <Lock size={19} />

              <input
                id="signup-password"
                type="password"
                name="password"
                placeholder="Create password"
                value={form.password}
                onChange={update}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            {/* CONFIRM PASSWORD */}

            <label htmlFor="signup-confirm-password">
              Confirm Password
            </label>

            <div className="input-wrap">
              <Lock size={19} />

              <input
                id="signup-confirm-password"
                type="password"
                name="confirmPassword"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={update}
                autoComplete="new-password"
                required
              />
            </div>

            {/* SUBMIT */}

            <button
              className="primary-button"
              type="submit"
            >
              Submit Registration
              <ArrowRight size={19} />
            </button>

          </form>

          {/* LOGIN LINK */}

          <p className="signup-prompt">
            Already registered?{' '}
            <Link to="/login">
              Sign in
            </Link>
          </p>

          {/* SECURITY NOTE */}

          <div className="security-note">
            <Lock size={15} />
            Your account requires administrator approval.
          </div>

        </div>

      </section>

    </div>
  )
}
