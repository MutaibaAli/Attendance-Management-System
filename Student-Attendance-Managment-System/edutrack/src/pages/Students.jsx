// src/pages/Students.jsx
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { useApp } from '../context/AppContext'
import StudentModal from '../components/StudentModal'

export default function Students() {
  const { students, addStudent, updateStudent, deleteStudent, getStudentStats } = useApp()
  const [searchParams] = useSearchParams()
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(false)
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) setSearch(q)
  }, [searchParams])

  const filtered = students.filter(s => {
    const q = search.toLowerCase()
    return !q ||
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      (s.course || '').toLowerCase().includes(q)
  })

  const openAdd  = () => { setEditing(null); setModal(true) }
  const openEdit = (s) => { setEditing(s);   setModal(true) }

  const handleSave = (data) => {
    if (editing) {
      updateStudent(editing.id, data)
      Swal.fire({ icon:'success', title:'Updated!', timer:1500, showConfirmButton:false })
    } else {
      const dup = students.find(s => s.rollNo === data.rollNo)
      if (dup) { Swal.fire({ icon:'error', title:'Roll No already exists!' }); return }
      addStudent(data)
      Swal.fire({ icon:'success', title:'Student added!', timer:1500, showConfirmButton:false })
    }
    setModal(false)
  }

  const handleDelete = async (student) => {
    const res = await Swal.fire({
      title: 'Delete Student?',
      html: `Remove <b>${student.name}</b> from the system?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, delete',
    })
    if (res.isConfirmed) {
      deleteStudent(student.id)
      Swal.fire({ icon:'success', title:'Deleted', timer:1200, showConfirmButton:false })
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Students Management</h1>
          <p className="page-sub">
            Total {students.length} student{students.length !== 1 ? 's' : ''} enrolled in various programs.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
      </div>

      {/* Search */}
      <div className="search-bar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          type="text"
          placeholder="Search by name, roll no, or course..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-card-header">Student Directory</div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Email</th>
                <th>Attendance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty">
                      <span style={{ fontSize:36 }}>👨‍🎓</span>
                      <p>{students.length === 0 ? 'No students yet. Click + Add Student.' : 'No results found.'}</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map(s => {
                const stats = getStudentStats(s.id)
                return (
                  <tr key={s.id}>
                    <td className="td-roll">{s.rollNo}</td>
                    <td>
                      <div className="student-cell">
                        <div className="avatar">{s.name.charAt(0).toUpperCase()}</div>
                        {s.name}
                      </div>
                    </td>
                    <td>{s.course || '—'}</td>
                    <td>{s.semester || '—'}</td>
                    <td className="td-email">{s.email || '—'}</td>
                    <td>
                      {stats.pct !== null ? (
                        <div className="att-mini">
                          <div className="att-mini-bar">
                            <div
                              className={`att-mini-fill ${stats.pct >= 75 ? 'fill-good' : stats.pct >= 50 ? 'fill-warn' : 'fill-bad'}`}
                              style={{ width: `${stats.pct}%` }}
                            />
                          </div>
                          <span className={stats.pct >= 75 ? 'pct-good' : stats.pct >= 50 ? 'pct-warn' : 'pct-bad'}>
                            {stats.pct}%
                          </span>
                        </div>
                      ) : <span className="no-data">—</span>}
                    </td>
                    <td>
                      <div className="action-row">
                        <button className="icon-btn edit-btn" onClick={() => openEdit(s)} title="Edit">✏️</button>
                        <button className="icon-btn del-btn"  onClick={() => handleDelete(s)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <StudentModal
          student={editing}
          onSave={handleSave}
          onClose={() => setModal(false)}
        />
      )}
    </div>
  )
}
