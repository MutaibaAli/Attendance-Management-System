# EduTrack Pro — Backend Setup

## Quick Start

### 1. Run the SQL setup script
Open **SQL Server Management Studio (SSMS)**, connect to `DESKTOP-EPEPJEH\SQLEXPRESS`, and run `setup.sql`. It creates `EduTrackProDB` so an older `EduTrackDB` database is left unchanged. The backend connects with Windows authentication through Microsoft ODBC Driver 18 for SQL Server.

### 2. Install Node.js dependencies
```bash
cd edutrack-backend
copy .env.example .env
npm install
```
Set `JWT_SECRET` in `.env` to a unique, long random value before starting the backend. Do not commit `.env`.

### 3. Create the dummy admin user
```bash
npm run seed
```
This creates: **Username: admin** | **Password: admin123**

### 4. Start the backend
```bash
npm run dev
```
API runs at: http://localhost:3001

### 5. Start the frontend (in a separate terminal)
```bash
cd ../edutrack
npm install
npm run dev
```
Frontend at: http://localhost:5173

---

## Dummy Login Credentials
| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/signup` | Sign up |
| GET | `/api/students` | Get all students |
| POST | `/api/students` | Add student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/attendance` | Get all attendance |
| GET | `/api/attendance/:date` | Get attendance for date |
| POST | `/api/attendance` | Save attendance for date |
