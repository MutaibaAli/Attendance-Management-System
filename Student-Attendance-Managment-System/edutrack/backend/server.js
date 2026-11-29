require('dotenv').config()
const express = require('express')
const cors    = require('cors')

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}))
app.use(express.json())

// ── Routes ───────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'))
app.use('/api/students',   require('./routes/students'))
app.use('/api/attendance', require('./routes/attendance'))

// Health check
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', message: 'EduTrack API is running 🎓', time: new Date() })
)

// 404
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }))

app.listen(PORT, () => {
  console.log(`\n🎓 EduTrack Pro API`)
  console.log(`   Running on: http://localhost:${PORT}`)
  console.log(`   Health: http://localhost:${PORT}/api/health\n`)
})
