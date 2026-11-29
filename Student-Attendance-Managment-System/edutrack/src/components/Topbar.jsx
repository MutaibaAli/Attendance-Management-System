// src/components/Topbar.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Swal from 'sweetalert2'

export default function Topbar({ onMenuClick }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleSearch = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      navigate(`/students?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
    }
  }

  const handleLogout = async () => {
    const res = await Swal.fire({
      title: 'Sign Out?',
      text: 'You will be returned to the login screen.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      confirmButtonText: 'Yes, sign out',
    })
    if (res.isConfirmed) logout()
  }

  return (
    <header className="topbar">
      <button className="hamburger" onClick={onMenuClick} aria-label="Toggle menu">
        <span /><span /><span />
      </button>
      <div className="topbar-search">
        <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          type="text"
          placeholder="Search students..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleSearch}
        />
      </div>
      <div className="topbar-right">
        <div className="topbar-user">
          <div className="topbar-avatar">{(user?.name || user?.username || 'A')[0].toUpperCase()}</div>
          <div className="topbar-user-info">
            <span className="topbar-user-name">{user?.name || user?.username || 'Admin'}</span>
            <span className="topbar-user-role">Administrator</span>
          </div>
        </div>
        <button className="topbar-logout" onClick={handleLogout} title="Sign out">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sign out
        </button>
      </div>
    </header>
  )
}
