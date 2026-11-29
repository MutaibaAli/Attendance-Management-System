// src/pages/Signup.jsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Signup({ onSwitch }) {
  const { signup, login } = useAuth()
  const [form,    setForm]    = useState({ username: '', password: '', confirm: '', email: '', full_name: '' })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.username.trim())                               e.username  = 'Username is required'
    else if (form.username.trim().length < 3)                e.username  = 'Username must be at least 3 characters'
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username.trim())) e.username  = 'Letters, numbers and underscores only'
    if (!form.full_name.trim())                              e.full_name = 'Full name is required'
    if (form.email && !/\S+@\S+\.\S+/.test(form.email))     e.email     = 'Invalid email format'
    if (!form.password)                                      e.password  = 'Password is required'
    else if (form.password.length < 6)                       e.password  = 'Password must be at least 6 characters'
    if (form.password && form.confirm !== form.password)     e.confirm   = 'Passwords do not match'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      await signup({ username: form.username.trim(), password: form.password, email: form.email, full_name: form.full_name.trim() })
      // Auto login after signup
      await login(form.username.trim(), form.password)
    } catch (err) {
      setErrors({ form: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div>
          <div className="auth-brand-name">EduTrack Pro</div>
          <div className="auth-brand-sub">Attendance Management System</div>
        </div>
      </div>

      <div className="auth-card auth-card--wide">
        <div className="auth-card-header">
          <h1>Create account</h1>
          <p>Set up your EduTrack administrator account</p>
        </div>

        {errors.form && <div className="auth-alert auth-alert-error">⚠ {errors.form}</div>}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-row">
            <div className="auth-field">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Ali Hassan"
                value={form.full_name}
                onChange={e => set('full_name', e.target.value)}
                className={errors.full_name ? 'err' : ''}
              />
              {errors.full_name && <span className="auth-err">{errors.full_name}</span>}
            </div>
            <div className="auth-field">
              <label>Username *</label>
              <input
                type="text"
                placeholder="e.g. ali_admin"
                value={form.username}
                onChange={e => set('username', e.target.value)}
                className={errors.username ? 'err' : ''}
              />
              {errors.username && <span className="auth-err">{errors.username}</span>}
            </div>
          </div>

          <div className="auth-field">
            <label>Email (optional)</label>
            <input
              type="email"
              placeholder="admin@school.edu.pk"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              className={errors.email ? 'err' : ''}
            />
            {errors.email && <span className="auth-err">{errors.email}</span>}
          </div>

          <div className="auth-row">
            <div className="auth-field">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                className={errors.password ? 'err' : ''}
              />
              {errors.password && <span className="auth-err">{errors.password}</span>}
            </div>
            <div className="auth-field">
              <label>Confirm Password *</label>
              <input
                type="password"
                placeholder="Re-enter password"
                value={form.confirm}
                onChange={e => set('confirm', e.target.value)}
                className={errors.confirm ? 'err' : ''}
              />
              {errors.confirm && <span className="auth-err">{errors.confirm}</span>}
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <span className="auth-spinner" /> : null}
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account?{' '}
          <button onClick={onSwitch}>Sign in</button>
        </div>
      </div>

      <p className="auth-footer">EduTrack Pro · Student Attendance System</p>
    </div>
  )
}
