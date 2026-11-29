// src/App.jsx
import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import Sidebar        from './components/Sidebar'
import Topbar         from './components/Topbar'
import Dashboard      from './pages/Dashboard'
import Students       from './pages/Students'
import MarkAttendance from './pages/MarkAttendance'
import History        from './pages/History'
import Login          from './pages/Login'
import Signup         from './pages/Signup'

function AuthGate() {
  const { isLoggedIn } = useAuth()
  const [showSignup, setShowSignup] = useState(false)

  if (!isLoggedIn) {
    return showSignup
      ? <Signup  onSwitch={() => setShowSignup(false)} />
      : <Login   onSwitch={() => setShowSignup(true)}  />
  }
  return <MainApp />
}

function MainApp() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <div className="main-area">
            <Topbar onMenuClick={() => setSidebarOpen(o => !o)} />
            <main className="content-area">
              <Routes>
                <Route path="/"           element={<Dashboard />}      />
                <Route path="/students"   element={<Students />}       />
                <Route path="/attendance" element={<MarkAttendance />} />
                <Route path="/history"    element={<History />}        />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  )
}
