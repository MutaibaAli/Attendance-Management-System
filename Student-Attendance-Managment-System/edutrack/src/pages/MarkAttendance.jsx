// src/pages/MarkAttendance.jsx
import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { useApp } from '../context/AppContext'

export default function MarkAttendance() {
  const { students, saveAttendance, getAttendanceForDate } = useApp()

  const todayStr = () => {
    const d = new Date()
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')
  }

  const [date,    setDate]    = useState(todayStr())
  const [records, setRecords] = useState({})
  const [saving,  setSaving]  = useState(false)

  useEffect(() => {
    const existing = getAttendanceForDate(date)
    if (Object.keys(existing).length > 0) {
      setRecords(existing)
    } else {
      const defaults = {}
      students.forEach(s => { defaults[s.id] = 'present' })
      setRecords(defaults)
    }
  }, [date, students, getAttendanceForDate])

  const mark = (id, val) => setRecords(r => ({ ...r, [id]: val }))

  const presentCount = Object.values(records).filter(v => v === 'present').length
  const absentCount  = Object.values(records).filter(v => v === 'absent').length
  const lateCount    = Object.values(records).filter(v => v === 'late').length

  const fmtDate = (d) => {
    if (!d) return ''
    return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'numeric', day: 'numeric', year: 'numeric',
    })
  }

  const handleSave = async () => {
    if (students.length === 0) {
      Swal.fire({ icon:'info', title:'No Students', text:'Add students first.' })
      return
    }
    setSaving(true)
    await saveAttendance(date, records)
    setSaving(false)
    Swal.fire({
      icon: 'success',
      title: 'Attendance Saved!',
      html: `<p>Present: <b>${presentCount}</b> &nbsp; Absent: <b>${absentCount}</b> &nbsp; Late: <b>${lateCount}</b></p>`,
      timer: 2000,
      showConfirmButton: false,
    })
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Mark Attendance</h1>
        <div className="att-header-right">
          <div className="date-wrap">
            <input
              type="date"
              className="date-input"
              value={date}
              max={todayStr()}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <div className="att-legend">
            <span className="leg-present">● PRESENT</span>
            <span className="leg-absent">● ABSENT</span>
            <span className="leg-late">● LATE</span>
          </div>
          <button
            className={`btn btn-primary ${saving ? 'btn-loading' : ''}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : '💾 Save Attendance'}
          </button>
        </div>
      </div>

      <p className="att-sub">
        Showing <strong>{students.length}</strong> student{students.length !== 1 ? 's' : ''} for{' '}
        <strong>{fmtDate(date)}</strong>
      </p>

      <div className="table-card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Attendance Status</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="empty">
                      <span style={{ fontSize:36 }}>📋</span>
                      <p>No students enrolled. Add students first.</p>
                    </div>
                  </td>
                </tr>
              ) : students.map(s => {
                const cur = records[s.id] || 'present'
                return (
                  <tr key={s.id} className={`att-row att-row--${cur}`}>
                    <td className="td-roll">{s.rollNo}</td>
                    <td className="td-bold">{s.name}</td>
                    <td>{s.course || '—'}</td>
                    <td>
                      <div className="radio-group">
                        <label className="radio-lbl radio-present">
                          <input type="radio" name={`att_${s.id}`} value="present"
                            checked={cur === 'present'} onChange={() => mark(s.id, 'present')} />
                          Present
                        </label>
                        <label className="radio-lbl radio-absent">
                          <input type="radio" name={`att_${s.id}`} value="absent"
                            checked={cur === 'absent'}  onChange={() => mark(s.id, 'absent')} />
                          Absent
                        </label>
                        <label className="radio-lbl radio-late">
                          <input type="radio" name={`att_${s.id}`} value="late"
                            checked={cur === 'late'}    onChange={() => mark(s.id, 'late')} />
                          Late
                        </label>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {students.length > 0 && (
        <div className="att-summary-bar">
          <div className="att-counts">
            <span className="count-present">✔ {presentCount} Present</span>
            <span className="count-absent">✕ {absentCount} Absent</span>
            {lateCount > 0 && <span className="count-late">⏰ {lateCount} Late</span>}
          </div>
          <button
            className={`btn btn-primary ${saving ? 'btn-loading' : ''}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : '💾 Save Attendance'}
          </button>
        </div>
      )}
    </div>
  )
}
