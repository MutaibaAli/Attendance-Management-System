require('dotenv').config()
const express  = require('express')
const bcrypt   = require('bcryptjs')
const jwt      = require('jsonwebtoken')
const SECRET   = require('../config/auth')
const { getPool, sql } = require('../config/db')

const router = express.Router()

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password)
      return res.status(400).json({ error: 'Username and password are required' })
    
    const pool   = await getPool()
    const result = await pool.request()
      .input('username', sql.NVarChar, username.trim())
      .query('SELECT * FROM users WHERE username = @username')
    
    if (!result.recordset.length)
      return res.status(401).json({ error: 'Invalid username or password' })
    
    const user  = result.recordset[0]
    const valid = await bcrypt.compare(password, user.password)
    if (!valid)
      return res.status(401).json({ error: 'Invalid username or password' })
    
    const token = jwt.sign(
      { id: user.id, username: user.username, name: user.full_name },
      SECRET,
      { expiresIn: '24h' }
    )
    res.json({
      token,
      user: { id: user.id, username: user.username, name: user.full_name, email: user.email }
    })
  } catch (err) {
    console.error('[login]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { username, password, email, full_name } = req.body
    
    if (!username || username.trim().length < 3)
      return res.status(400).json({ error: 'Username must be at least 3 characters' })
    if (!password || password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' })
    if (!/^[a-zA-Z0-9_]+$/.test(username.trim()))
      return res.status(400).json({ error: 'Username can only contain letters, numbers, and underscores' })
    
    const pool = await getPool()
    const existing = await pool.request()
      .input('username', sql.NVarChar, username.trim())
      .query('SELECT id FROM users WHERE username = @username')
    
    if (existing.recordset.length)
      return res.status(409).json({ error: 'Username already taken' })
    
    const hash = await bcrypt.hash(password, 10)
    await pool.request()
      .input('username',  sql.NVarChar, username.trim())
      .input('password',  sql.NVarChar, hash)
      .input('email',     sql.NVarChar, email     || '')
      .input('full_name', sql.NVarChar, full_name || username.trim())
      .query(`INSERT INTO users (username, password, email, full_name)
              VALUES (@username, @password, @email, @full_name)`)
    
    res.status(201).json({ message: 'Account created successfully' })
  } catch (err) {
    console.error('[signup]', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
