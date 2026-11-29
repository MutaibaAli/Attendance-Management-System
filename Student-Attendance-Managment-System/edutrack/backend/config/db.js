require('dotenv').config()
const sql = require('mssql/msnodesqlv8')

const serverName = process.env.DB_SERVER || `${process.env.COMPUTERNAME || 'localhost'}\\SQLEXPRESS`
const server = process.env.DB_INSTANCE && !serverName.includes('\\')
  ? `${serverName}\\${process.env.DB_INSTANCE}`
  : serverName
const database = process.env.DB_NAME || 'EduTrackProDB'
const encrypt = process.env.DB_ENCRYPT === 'true'

const config = {
  connectionString: process.env.DB_CONNECTION_STRING || [
    `Driver={${process.env.DB_ODBC_DRIVER || 'ODBC Driver 18 for SQL Server'}}`,
    `Server={${server}}`,
    `Database={${database}}`,
    'Trusted_Connection=Yes',
    `Encrypt=${encrypt ? 'Yes' : 'No'}`,
    'TrustServerCertificate=Yes',
  ].join(';') + ';',
  options: {
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  }
}

let pool = null

async function getPool() {
  if (!pool) {
    pool = await sql.connect(config)
    console.log('✅ Connected to SQL Server')
  }
  return pool
}

module.exports = { getPool, sql }
