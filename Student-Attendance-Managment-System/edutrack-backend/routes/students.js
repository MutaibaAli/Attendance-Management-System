const express = require('express')
const { getPool, sql } = require('../config/db')
const auth = require('../middleware/auth')

const router = express.Router()
router.use(auth)

// GET /api/students
router.get('/', async (req, res) => {
  try {
    const pool   = await getPool()
    const result = await pool.request()
      .query('SELECT * FROM students ORDER BY created_at DESC')
    
    const students = result.recordset.map(s => ({
      id:        s.id,
      rollNo:    s.roll_no,
      name:      s.name,
      course:    s.course,
      semester:  s.semester,
      email:     s.email,
      phone:     s.phone,
      createdAt: s.created_at,
    }))
    res.json(students)
  } catch (err) {
    console.error('[GET /students]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/students
router.post('/', async (req, res) => {
  try {
    const { rollNo, name, course, semester, email, phone } = req.body
    
    if (!rollNo || !rollNo.trim()) return res.status(400).json({ error: 'Roll No is required' })
    if (!name   || !name.trim())   return res.status(400).json({ error: 'Name is required' })
    
    const pool = await getPool()
    const dup  = await pool.request()
      .input('rollNo', sql.NVarChar, rollNo.trim())
      .query('SELECT id FROM students WHERE roll_no = @rollNo')
    
    if (dup.recordset.length)
      return res.status(409).json({ error: 'Roll No already exists' })
    
    const id = 's_' + Date.now()
    await pool.request()
      .input('id',       sql.NVarChar, id)
      .input('rollNo',   sql.NVarChar, rollNo.trim())
      .input('name',     sql.NVarChar, name.trim())
      .input('course',   sql.NVarChar, course   || '')
      .input('semester', sql.NVarChar, semester  || '1st')
      .input('email',    sql.NVarChar, email    || '')
      .input('phone',    sql.NVarChar, phone    || '')
      .query(`INSERT INTO students (id, roll_no, name, course, semester, email, phone)
              VALUES (@id, @rollNo, @name, @course, @semester, @email, @phone)`)
    
    const r = await pool.request()
      .input('id', sql.NVarChar, id)
      .query('SELECT * FROM students WHERE id = @id')
    
    const s = r.recordset[0]
    res.status(201).json({
      id: s.id, rollNo: s.roll_no, name: s.name, course: s.course,
      semester: s.semester, email: s.email, phone: s.phone, createdAt: s.created_at
    })
  } catch (err) {
    console.error('[POST /students]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// PUT /api/students/:id
router.put('/:id', async (req, res) => {
  try {
    const { rollNo, name, course, semester, email, phone } = req.body
    const pool = await getPool()
    
    // Check rollNo uniqueness (excluding current student)
    const dup = await pool.request()
      .input('rollNo', sql.NVarChar, rollNo)
      .input('id',     sql.NVarChar, req.params.id)
      .query('SELECT id FROM students WHERE roll_no = @rollNo AND id <> @id')
    if (dup.recordset.length)
      return res.status(409).json({ error: 'Roll No already in use by another student' })
    
    await pool.request()
      .input('id',       sql.NVarChar, req.params.id)
      .input('rollNo',   sql.NVarChar, rollNo)
      .input('name',     sql.NVarChar, name)
      .input('course',   sql.NVarChar, course   || '')
      .input('semester', sql.NVarChar, semester  || '1st')
      .input('email',    sql.NVarChar, email    || '')
      .input('phone',    sql.NVarChar, phone    || '')
      .query(`UPDATE students
              SET roll_no=@rollNo, name=@name, course=@course,
                  semester=@semester, email=@email, phone=@phone
              WHERE id = @id`)
    
    res.json({ message: 'Student updated successfully' })
  } catch (err) {
    console.error('[PUT /students/:id]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool()
    await pool.request()
      .input('id', sql.NVarChar, req.params.id)
      .query('DELETE FROM students WHERE id = @id')
    res.json({ message: 'Student deleted' })
  } catch (err) {
    console.error('[DELETE /students/:id]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
