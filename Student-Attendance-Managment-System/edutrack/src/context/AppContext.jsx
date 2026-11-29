// src/context/AppContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AppContext = createContext(null)

function getToken() {
  return localStorage.getItem('et_token') || ''
}

function authHeaders() {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` }
}

async function apiFetch(url, opts = {}) {
  const res  = await fetch(url, { headers: authHeaders(), ...opts })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export function AppProvider({ children }) {
  const [students,   setStudents]   = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading,    setLoading]    = useState(true)

  // Load all data from API on mount
  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const [sts, att] = await Promise.all([
          apiFetch('/api/students'),
          apiFetch('/api/attendance'),
        ])
        if (!alive) return
        setStudents(sts)
        setAttendance(att)
      } catch (err) {
        console.warn('API load failed, falling back to localStorage:', err.message)
        // Fallback: try localStorage (backward compat)
        try {
          const lsStudents   = JSON.parse(localStorage.getItem('edutrack_students')   || '[]')
          const lsAttendance = JSON.parse(localStorage.getItem('edutrack_attendance') || '{}')
          if (alive) { setStudents(lsStudents); setAttendance(lsAttendance) }
        } catch {}
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [])

  // ── Students CRUD ─────────────────────────────
  const addStudent = useCallback(async (data) => {
    try {
      const student = await apiFetch('/api/students', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      setStudents(prev => [student, ...prev])
      return student
    } catch (err) {
      throw err
    }
  }, [])

  const updateStudent = useCallback(async (id, data) => {
    await apiFetch(`/api/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
  }, [])

  const deleteStudent = useCallback(async (id) => {
    await apiFetch(`/api/students/${id}`, { method: 'DELETE' })
    setStudents(prev => prev.filter(s => s.id !== id))
    setAttendance(prev => {
      const next = { ...prev }
      Object.keys(next).forEach(date => { delete next[date][id] })
      return next
    })
  }, [])

  // ── Attendance ────────────────────────────────
  const saveAttendance = useCallback(async (date, records) => {
    await apiFetch('/api/attendance', {
      method: 'POST',
      body: JSON.stringify({ date, records }),
    })
    setAttendance(prev => ({ ...prev, [date]: records }))
  }, [])

  const getAttendanceForDate = useCallback((date) => attendance[date] || {}, [attendance])

  // ── Derived helpers ───────────────────────────
  const getTodayStats = useCallback(() => {
    const today = new Date().toISOString().split('T')[0]
    const rec   = attendance[today] || {}
    const total   = students.length
    const present = Object.values(rec).filter(v => v === 'present').length
    const absent  = Object.values(rec).filter(v => v === 'absent').length
    const late    = Object.values(rec).filter(v => v === 'late').length
    const pct     = total > 0 ? Math.round((present / total) * 100) : 0
    return { present, absent, late, total, percentage: pct, marked: Object.keys(rec).length > 0 }
  }, [attendance, students])

  const getLast7DaysTrend = useCallback(() => {
    const result = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const rec     = attendance[dateStr] || {}
      const total   = students.length
      const present = Object.values(rec).filter(v => v === 'present').length
      result.push({
        date:       d.toLocaleDateString('en-US', { weekday: 'short' }),
        percentage: total > 0 ? Math.round((present / total) * 100) : 0,
        present,
      })
    }
    return result
  }, [attendance, students])

  const getStudentStats = useCallback((id) => {
    let present = 0, absent = 0, late = 0
    Object.values(attendance).forEach(day => {
      if (day[id] === 'present') present++
      else if (day[id] === 'absent') absent++
      else if (day[id] === 'late') late++
    })
    const total = present + absent + late
    return { present, absent, late, total, pct: total > 0 ? Math.round((present / total) * 100) : null }
  }, [attendance])

  if (loading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', flexDirection:'column', gap:14, background:'#f4f6fb' }}>
        <div style={{ width:40, height:40, border:'3px solid #e2e8f0', borderTopColor:'#2563eb', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <p style={{ color:'#64748b', fontSize:14 }}>Loading EduTrack…</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    )
  }

  return (
    <AppContext.Provider value={{
      students, attendance,
      addStudent, updateStudent, deleteStudent,
      saveAttendance, getAttendanceForDate,
      getTodayStats, getLast7DaysTrend, getStudentStats,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
