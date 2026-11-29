const express = require('express')
const { getPool, sql } = require('../config/db')
const auth = require('../middleware/auth')

const router = express.Router()
router.use(auth)

// GET /api/attendance  — all records as { date: { studentId: status } }
router.get('/', async (req, res) => {
  try {
    const pool   = await getPool()
    const result = await pool.request()
      .query('SELECT student_id, date, status FROM attendance ORDER BY date DESC')
    
    const formatted = {}
    result.recordset.forEach(r => {
      const dateStr = typeof r.date === 'string'
        ? r.date.split('T')[0]
        : r.date.toISOString().split('T')[0]
      if (!formatted[dateStr]) formatted[dateStr] = {}
      formatted[dateStr][r.student_id] = r.status
    })
    
    res.json(formatted)
  } catch (err) {
    console.error('[GET /attendance]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/attendance/:date
router.get('/:date', async (req, res) => {
  try {
    const pool   = await getPool()
    const result = await pool.request()
      .input('date', sql.Date, req.params.date)
      .query('SELECT student_id, status FROM attendance WHERE date = @date')
    
    const records = {}
    result.recordset.forEach(r => { records[r.student_id] = r.status })
    res.json(records)
  } catch (err) {
    console.error('[GET /attendance/:date]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/attendance  — save records for a date
router.post('/', async (req, res) => {
  try {
    const { date, records } = req.body
    if (!date || !records)
      return res.status(400).json({ error: 'date and records are required' })
    
    const pool = await getPool()
    const transaction = new sql.Transaction(pool)
    await transaction.begin()
    
    try {
      await transaction.request()
        .input('date', sql.Date, date)
        .query('DELETE FROM attendance WHERE date = @date')
      
      for (const [studentId, status] of Object.entries(records)) {
        await transaction.request()
          .input('studentId', sql.NVarChar, studentId)
          .input('date',      sql.Date,     date)
          .input('status',    sql.NVarChar, status)
          .query(`INSERT INTO attendance (student_id, date, status)
                  VALUES (@studentId, @date, @status)`)
      }
      
      await transaction.commit()
      res.json({ message: 'Attendance saved', date, count: Object.keys(records).length })
    } catch (err) {
      await transaction.rollback()
      throw err
    }
  } catch (err) {
    console.error('[POST /attendance]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
