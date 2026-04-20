import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { BatchProvider } from './context/BatchContext'
import { Layout } from './components/Layout'
import { LoadingScreen } from './components/UI'
import LoginPage    from './pages/LoginPage'
import RecruitmentPage from './pages/RecruitmentPage'
import ProfilePage from './pages/ProfilePage'
import {
  DashboardPage, LearningPage, WeeklyReportsPage,
  StudentsPage, AlumniPage, EventsPage, KPIPage,
} from './pages/OtherPages'
import './index.css'

// ── Protected route wrapper ───────────────────────────────────────────────────
function Protected({ children, module }) {
  const { user, loading, can } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user)   return <Navigate to="/login" replace />
  if (module && !can(module)) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center',
      height:'60vh', flexDirection:'column', gap:12 }}>
      <div style={{ fontSize:40 }}>🔒</div>
      <div style={{ fontSize:16, fontWeight:600 }}>Akses Ditolak</div>
      <div style={{ fontSize:13, color:'var(--text3)' }}>
        Role Anda tidak memiliki akses ke halaman ini.
      </div>
    </div>
  )
  return children
}

// ── Root redirect ─────────────────────────────────────────────────────────────
function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  return <Navigate to={user ? '/dashboard' : '/login'} replace />
}

// ── App ───────────────────────────────────────────────────────────────────────
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BatchProvider>
          <Routes>
          <Route path="/"       element={<RootRedirect />} />
          <Route path="/login"  element={<LoginPage />} />

          {/* Protected pages — all wrapped in Layout */}
          <Route path="/dashboard" element={
            <Protected module="overview"><Layout><DashboardPage /></Layout></Protected>
          }/>
          <Route path="/profile" element={
            <Protected module="profile"><Layout><ProfilePage /></Layout></Protected>
          }/>
          <Route path="/recruitment" element={
            <Protected module="recruitment"><Layout><RecruitmentPage /></Layout></Protected>
          }/>
          <Route path="/learning" element={
            <Protected module="learning"><Layout><LearningPage /></Layout></Protected>
          }/>
          <Route path="/weekly-reports" element={
            <Protected module="weekly"><Layout><WeeklyReportsPage /></Layout></Protected>
          }/>
          <Route path="/students" element={
            <Protected module="students"><Layout><StudentsPage /></Layout></Protected>
          }/>
          <Route path="/alumni" element={
            <Protected module="alumni"><Layout><AlumniPage /></Layout></Protected>
          }/>
          <Route path="/events" element={
            <Protected module="events"><Layout><EventsPage /></Layout></Protected>
          }/>
          <Route path="/kpi" element={
            <Protected module="kpi"><Layout><KPIPage /></Layout></Protected>
          }/>

          {/* 404 */}
          <Route path="*" element={
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center',
              height:'100vh', flexDirection:'column', gap:12 }}>
              <div style={{ fontSize:56 }}>404</div>
              <div style={{ fontSize:16, fontWeight:600, color:'var(--text2)' }}>Halaman tidak ditemukan</div>
            </div>
          }/>
        </Routes>
        </BatchProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)
