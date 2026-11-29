require('dotenv').config()
const bcrypt = require('bcryptjs')
const { getPool, sql } = require('./config/db')

async function seed() {
  console.log('🌱 Seeding database...')
  const pool = await getPool()
  
  // Create dummy admin user (password: admin123)
  const hash = await bcrypt.hash('admin123', 10)
  await pool.request()
    .input('username',  sql.NVarChar, 'admin')
    .input('password',  sql.NVarChar, hash)
    .input('email',     sql.NVarChar, 'admin@edutrack.com')
    .input('full_name', sql.NVarChar, 'Admin User')
    .query(`
      IF NOT EXISTS (SELECT 1 FROM users WHERE username = @username)
        INSERT INTO users (username, password, email, full_name)
        VALUES (@username, @password, @email, @full_name)
      ELSE
        UPDATE users SET password = @password WHERE username = @username
    `)
  
  console.log('✅ Dummy admin user created:')
  console.log('   Username : admin')
  console.log('   Password : admin123')
  process.exit(0)
}

seed().catch(err => { console.error('❌ Seed failed:', err.message); process.exit(1) })
