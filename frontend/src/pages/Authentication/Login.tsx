
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import './Login.css'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight
} from 'lucide-react'

import Logo from '../../components/Logo'

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      alert('Please enter your email and password.')
      return
    }

    alert(
      'Demo Login: Backend authentication will be connected later.'
    )
  }

  return (
    <div className="auth-page">

      {/* LEFT VISUAL SECTION */}

      <section className="auth-visual">

        <Logo />

        <div className="visual-content">

          <span className="eyebrow">
            CARE • COMFORT • COMPASSION
          </span>

          <h1>
            Better care begins with better management.
          </h1>

          <p>
            A connected platform for resident care,
            medical records, daily activities and
            family coordination.
          </p>

          <div className="visual-bottom">

            <div className="visual-stat">
              <strong>One Platform</strong>
              <span>Complete Care Management</span>
            </div>

            <div className="visual-stat">
              <strong>Every Day</strong>
              <span>Care with Dignity</span>
            </div>

          </div>

        </div>

        <span className="copyright">
          © 2026 OLD HOME Management System
        </span>

      </section>

      {/* RIGHT LOGIN SECTION */}

      <section className="auth-form-section">

        <div className="auth-card">

          <div className="mobile-brand">
            <Logo />
          </div>

          <span className="form-label">
            WELCOME BACK
          </span>

          <h2>Sign in to your account</h2>

          <p className="form-description">
            Enter your credentials to access your workspace.
          </p>

          <form onSubmit={handleLogin}>

            {/* EMAIL */}

            <label htmlFor="login-email">
              Email Address
            </label>

            <div className="input-wrap">

              <Mail size={19} />

              <input
                id="login-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

            </div>

            {/* PASSWORD */}

            <div className="password-heading">

              <label htmlFor="login-password">
                Password
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>

            </div>

            <div className="input-wrap">

              <Lock size={19} />

              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>

            </div>

            {/* REMEMBER ME */}

            <label className="remember">
              <input type="checkbox" />
              Remember me
            </label>

            {/* LOGIN BUTTON */}

            <button
              className="primary-button"
              type="submit"
            >
              Sign In
              <ArrowRight size={19} />
            </button>

          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* SIGNUP LINK */}

          <p className="signup-prompt">
            Are you a family member?{' '}
            <Link to="/signup">
              Create an account
            </Link>
          </p>

          {/* SECURITY NOTE */}

          <div className="security-note">

            <Lock size={15} />

            <span>
              Secure access for authorized users only
            </span>

          </div>

        </div>

      </section>

    </div>
  )
}
