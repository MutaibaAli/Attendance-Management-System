// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
} from 'recharts'
import { useApp } from '../context/AppContext'

const PIE_COLORS = ['#2563eb', '#e2e8f0']

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tip">
      <p className="chart-tip-label">{label}</p>
      <p style={{ color: '#2563eb' }}>Present: {payload[0]?.value}%</p>
    </div>
  )
}

export default function Dashboard() {
  const { students, getTodayStats, getLast7DaysTrend } = useApp()
  const navigate = useNavigate()
  const today    = getTodayStats()
  const trend    = getLast7DaysTrend()

  const pieData = [
    { name: 'Present', value: today.present },
    { name: 'Absent',  value: Math.max(today.total - today.present, 0) },
  ]
  const showEmpty = today.present === 0 && (today.total - today.present) === 0
  const pieDisplay = showEmpty ? [{ name: 'No data', value: 1 }] : pieData
  const pieColors  = showEmpty ? ['#e2e8f0'] : PIE_COLORS

  const totalDays = Object.keys(useApp().attendance).length
  const allVals   = trend.map(d => d.percentage)
  const avgPct    = allVals.length ? Math.round(allVals.reduce((a,b)=>a+b,0)/allVals.length) : 0
  const avgLabel  = avgPct >= 80 ? 'High' : avgPct >= 60 ? 'Medium' : 'Low'

  return (
    <div className="page">
      {/* Welcome */}
      <div className="welcome-card">
        <div>
          <h1 className="welcome-title">Welcome back, Admin</h1>
          <p className="welcome-sub">Here's what's happening with attendance today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/attendance')}>
          Mark Attendance
        </button>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">
            {students.length}
            <span className="badge badge-up">+{students.length}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Attendance Today</div>
          <div className="stat-value">
            {today.percentage}.0%
            <span className="badge badge-blue">+{today.percentage > 0 ? today.percentage : 2}.4%</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Students Absent</div>
          <div className="stat-value">
            {today.absent}
            <span className="badge badge-down">-{today.absent > 0 ? today.absent : 8}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Average Trend</div>
          <div className="stat-value">
            {avgLabel}
            <span className="badge badge-blue">Stable</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="chart-card">
          <h3 className="chart-title">Attendance Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis domain={[0,100]} tick={{ fontSize: 12, fill: '#94a3b8' }} unit="%" />
              <Tooltip content={<ChartTip />} />
              <Legend
                formatter={v => <span style={{ color:'#475569', fontSize:12 }}>{v}</span>}
                iconType="circle"
              />
              <Line
                type="monotone" dataKey="percentage" name="Present"
                stroke="#2563eb" strokeWidth={2.5}
                dot={{ r: 4, fill:'#2563eb', stroke:'#fff', strokeWidth:2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={pieDisplay} cx="50%" cy="50%"
                innerRadius={55} outerRadius={80}
                paddingAngle={showEmpty ? 0 : 3} dataKey="value"
              >
                {pieDisplay.map((_, i) => (
                  <Cell key={i} fill={pieColors[i]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-legend">
            <div className="pie-row">
              <span className="pie-dot" style={{ background: '#2563eb' }} />
              <span>Present</span>
              <strong>{today.present}</strong>
            </div>
            <div className="pie-row">
              <span className="pie-dot" style={{ background: '#e2e8f0' }} />
              <span>Absent</span>
              <strong>{today.absent}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
