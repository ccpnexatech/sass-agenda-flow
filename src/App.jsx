import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { seedLocalStorage } from './data/seed'
import { AppLayout } from './components/layout/AppLayout'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import AppointmentsPage from './pages/appointments/AppointmentsPage'
import ClientsPage from './pages/clients/ClientsPage'
import ClientProfilePage from './pages/clients/ClientProfilePage'
import ServicesPage from './pages/services/ServicesPage'
import ReportsPage from './pages/reports/ReportsPage'
import SettingsPage from './pages/settings/SettingsPage'

function RequireAuth({ children }) {
  const isAuth = localStorage.getItem('af_auth') === 'true'
  return isAuth ? children : <Navigate to="/login" replace />
}

function RedirectIfAuth({ children }) {
  const isAuth = localStorage.getItem('af_auth') === 'true'
  return isAuth ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  useEffect(() => {
    seedLocalStorage()
    const theme = localStorage.getItem('af_theme') || 'dark'
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/login" element={
          <RedirectIfAuth><LoginPage /></RedirectIfAuth>
        } />
        <Route path="/register" element={
          <RedirectIfAuth><RegisterPage /></RedirectIfAuth>
        } />

        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/clients/:id" element={<ClientProfilePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
