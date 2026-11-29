# EduTrack Student Attendance System

EduTrack is a student attendance app with a React/Vite frontend and an Express/SQL Server backend.

## Requirements

- Node.js 18 or newer
- SQL Server Express and Microsoft ODBC Driver 18 for SQL Server

## Run locally

1. Run `edutrack/backend/setup.sql` against your SQL Server instance.
2. From the project root, go to `edutrack\backend`, copy `.env.example` to `.env`, set a unique `JWT_SECRET`, then run `npm install` and `npm run seed`.
3. Start the API from `edutrack\backend` with `npm start`.
4. In a separate terminal, from the project root go to `edutrack`, run `npm install`, then `npm run dev`.
5. Open http://localhost:5173.

See [frontend setup](./edutrack/README.md) and [backend setup](./edutrack/backend/START.md) for details.
