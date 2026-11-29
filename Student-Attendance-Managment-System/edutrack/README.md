# EduTrack Pro — Student Attendance System
## Complete Setup Guide

---

## What's Inside

A clean, professional Student Attendance System built with:
- **React 18 + Vite** — fast dev server, instant HMR
- **React Router DOM v6** — client-side routing
- **Recharts** — Line chart & Pie chart on dashboard
- **SweetAlert2** — beautiful confirmation dialogs
- **localStorage** — all data saved in the browser (no backend needed)
- **Plain CSS only** — no Tailwind, no Bootstrap

---

## Project Structure

```
edutrack-pro/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx        ← Navigation sidebar
│   │   ├── Topbar.jsx         ← Top search bar
│   │   └── StudentModal.jsx   ← Add / Edit student form
│   ├── context/
│   │   └── AppContext.jsx     ← Global state (useContext + localStorage)
│   ├── hooks/
│   │   └── useLocalStorage.js ← Custom localStorage hook
│   ├── pages/
│   │   ├── Dashboard.jsx      ← Stats + charts
│   │   ├── Students.jsx       ← CRUD table
│   │   ├── MarkAttendance.jsx ← Mark present/absent/late
│   │   └── History.jsx        ← View past records
│   ├── App.jsx                ← Layout + routing
│   ├── main.jsx               ← Entry point
│   └── index.css              ← All styles
├── index.html
├── package.json
└── vite.config.js
```

---

## Setup Instructions

### Step 1 — Make sure Node.js is installed

Download from: https://nodejs.org (version 18 or higher recommended)

Check if installed:
```bash
node --version
npm --version
```

---

### Step 2 — Unzip the project

Unzip `edutrack-pro.zip` to any folder, then open a terminal there:

```bash
cd edutrack-pro
```

---

### Step 3 — Install dependencies

```bash
npm install
```

This installs React, Vite, Recharts, SweetAlert2, and React Router.
Takes about 30–60 seconds the first time.

---

### Step 4 — Run the development server

```bash
npm run dev
```

Open your browser and go to:
```
http://localhost:5173
```

The app is running! Any changes you make to files will instantly reflect in the browser.

---

## Other Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start dev server at localhost:5173 |
| `npm run build` | Build optimized production files to `/dist` |
| `npm run preview` | Preview the production build locally |

---

## How to Deploy (Free Hosting)

### Option A — Netlify (easiest)
1. Run `npm run build`
2. Go to https://netlify.com → drag & drop the `/dist` folder
3. Done! You get a live URL instantly.

### Option B — Vercel
1. Push your project to GitHub
2. Go to https://vercel.com → Import from GitHub
3. Vercel auto-detects Vite and deploys automatically.

---

## Features

### Dashboard
- Welcome banner with quick "Mark Attendance" button
- 4 stat cards: Total Students, Attendance Today %, Students Absent, Average Trend
- 7-day line chart (attendance percentage trend)
- Donut pie chart (today's present vs absent)

### Students Management
- Full CRUD: Add, Edit, Delete students
- Search by name, roll number, or course
- Attendance rate bar per student (green/yellow/red)
- SweetAlert2 confirmation on delete

### Mark Attendance
- Date picker (defaults to today, can't select future dates)
- Present / Absent / Late radio buttons per student
- Sticky save bar at bottom
- Saves instantly to localStorage

### Attendance History
- Filter by student name or roll number
- Filter by specific date
- Color-coded status pills (PRESENT / ABSENT / LATE)
- Clear Filters button

---

## Data Storage

All data is stored in the browser's **localStorage** under two keys:

| Key | Contents |
|-----|----------|
| `edutrack_students` | Array of student objects |
| `edutrack_attendance` | Object keyed by date → student statuses |

**Data persists across browser sessions automatically.**
To clear all data: open browser DevTools → Application → Local Storage → delete the keys.

---

## React Hooks Used

| Hook | Where | Purpose |
|------|-------|---------|
| `useState` | All components | Local UI state |
| `useEffect` | AppContext, pages | Side effects & data loading |
| `useContext` | All pages | Access global state |
| `useCallback` | AppContext | Memoized functions |
| `useMemo` | History, Students | Computed/filtered values |
| `useLocalStorage` | Custom hook | localStorage abstraction |

---

## Customization Tips

**Change colors:** Edit the CSS variables at the top of `src/index.css`

**Add a new field to students:** Edit `StudentModal.jsx` (add form field) and `AppContext.jsx` (update CRUD if needed)

**Add more pages:** Create a new file in `src/pages/`, add a `<Route>` in `App.jsx`, and a `<NavLink>` in `Sidebar.jsx`

---

## Common Issues

**`npm install` fails:**
Make sure Node.js is version 18+. Try deleting `node_modules` and running again.

**Port 5173 already in use:**
Vite will automatically try port 5174, 5175, etc. Check the terminal output for the actual URL.

**Data not saving:**
Make sure your browser allows localStorage (not in private/incognito mode, or localStorage is enabled).

---

*Built for college project presentation. Clean, fast, and fully offline.*
