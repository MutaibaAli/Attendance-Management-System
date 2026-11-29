// src/components/StudentModal.jsx
import { useState, useEffect } from 'react'

const SEMESTERS = ['1st','2nd','3rd','4th','5th','6th','7th','8th']
const EMPTY = { rollNo: '', name: '', course: '', semester: '1st', email: '', phone: '' }

export default function StudentModal({ student, onSave, onClose }) {
  const [form,   setForm]   = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(student ? { ...student } : EMPTY)
    setErrors({})
  }, [student])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}

    // Rule 1 — Roll No: required + 4–6 digits only
    if (!form.rollNo.trim())
      e.rollNo = 'Required'
    else if (!/^\d{4,6}$/.test(form.rollNo.trim()))
      e.rollNo = 'Roll No must be 4–6 digits (e.g. 1001)'

    // Rule 2 — Full Name: required + min 3 chars + letters/spaces only
    if (!form.name.trim())
      e.name = 'Required'
    else if (form.name.trim().length < 3)
      e.name = 'Name must be at least 3 characters'
    else if (!/^[a-zA-Z\s]+$/.test(form.name.trim()))
      e.name = 'Name must contain letters only'

    // Required
    if (!form.course.trim())
      e.course = 'Required'

    // Rule 3 — Email: fixed format (if provided)
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email))
      e.email = 'Invalid email format'

    // Rule 4 — Phone: Pakistani format 03xxxxxxxxx or +923xxxxxxxxx (if provided)
    if (form.phone.trim() && !/^(\+92|0)\d{10}$/.test(form.phone.replace(/[\s-]/g, '')))
      e.phone = 'Format: 03001234567 or +923001234567'

    return e
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSave(form)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{student ? 'Edit Student' : 'Add Student'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label>Roll No * <span className="field-hint">(4–6 digits)</span></label>
              <input
                value={form.rollNo}
                onChange={e => set('rollNo', e.target.value)}
                placeholder="e.g. 1001"
                maxLength={6}
                className={errors.rollNo ? 'err' : ''}
              />
              {errors.rollNo && <span className="err-msg">{errors.rollNo}</span>}
            </div>
            <div className="form-group">
              <label>Full Name * <span className="field-hint">(min 3 chars)</span></label>
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="e.g. Ali Hassan"
                className={errors.name ? 'err' : ''}
              />
              {errors.name && <span className="err-msg">{errors.name}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Course *</label>
              <input
                value={form.course}
                onChange={e => set('course', e.target.value)}
                placeholder="e.g. CS, BBA"
                className={errors.course ? 'err' : ''}
              />
              {errors.course && <span className="err-msg">{errors.course}</span>}
            </div>
            <div className="form-group">
              <label>Semester</label>
              <select value={form.semester} onChange={e => set('semester', e.target.value)}>
                {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email <span className="field-hint">(format: x@x.x)</span></label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="student@email.com"
                className={errors.email ? 'err' : ''}
              />
              {errors.email && <span className="err-msg">{errors.email}</span>}
            </div>
            <div className="form-group">
              <label>Phone <span className="field-hint">(03xxxxxxxxxx)</span></label>
              <input
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="03001234567"
                maxLength={13}
                className={errors.phone ? 'err' : ''}
              />
              {errors.phone && <span className="err-msg">{errors.phone}</span>}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {student ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
