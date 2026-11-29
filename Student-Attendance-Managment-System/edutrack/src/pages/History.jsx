// src/pages/History.jsx
import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'

export default function History() {
  const { attendance, students } = useApp()
  const [search,     setSearch]     = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const studentMap = useMemo(() => {
    const m = {}
    students.forEach(s => { m[s.id] = s })
    return m
  }, [students])

  const rows = useMemo(() => {
    const result = []
    const q = search.toLowerCase()
    const sorted = Object.keys(attendance).sort((a, b) => b.localeCompare(a))
    sorted.forEach(date => {
      if (dateFilter && date !== dateFilter) return
      const rec = attendance[date]
      Object.keys(rec).forEach(sid => {
        const s = studentMap[sid]
        if (!s) return
        if (q && !s.name.toLowerCase().includes(q) && !s.rollNo.toLowerCase().includes(q)) return
        result.push({ date, student: s, status: rec[sid] })
      })
    })
    return result
  }, [attendance, studentMap, search, dateFilter])

  const fmtDate = (d) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'numeric', day: 'numeric', year: 'numeric',
    })

  const clearFilters = () => { setSearch(''); setDateFilter('') }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Attendance History</h1>
      </div>

      {/* Filters */}
      <div className="hist-filters">
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search student name or roll no..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
        </div>
        <input
          type="date"
          className="date-input"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
        />
        <button className="btn btn-ghost" onClick={clearFilters}>Clear Filters</button>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="empty">
                      <span style={{ fontSize: 36 }}>📋</span>
                      <p>{Object.keys(attendance).length === 0
                        ? 'No attendance records yet. Mark attendance first.'
                        : 'No records match your filters.'
                      }</p>
                    </div>
                  </td>
                </tr>
              ) : rows.map((r, i) => (
                <tr key={i}>
                  <td className="td-date">{fmtDate(r.date)}</td>
                  <td className="td-roll">{r.student.rollNo}</td>
                  <td className="td-bold">{r.student.name}</td>
                  <td>
                    <span className={`status-pill status-${r.status}`}>
                      {r.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
