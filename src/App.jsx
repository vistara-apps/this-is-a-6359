import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './lib/auth/useAuth'

// Layout
import AppLayout from './components/layout/AppLayout'

// Auth Pages
import Login from './pages/Auth/Login'
import Signup from './pages/Auth/Signup'
import TikTokConnect from './pages/Auth/TikTokConnect'

// Onboarding Pages
import OnboardingWizard from './pages/Onboarding/OnboardingWizard'

// App Pages
import Dashboard from './components/Dashboard'
import Orders from './components/Orders'
import Inventory from './components/Inventory'
import Analytics from './components/Analytics'
import Settings from './components/Settings'

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full"></div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

function App() {
  const { user, isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" replace />} />
      <Route path="/connect-tiktok" element={
        <ProtectedRoute>
          <TikTokConnect />
        </ProtectedRoute>
      } />
      
      {/* Onboarding Routes */}
      <Route path="/onboarding/*" element={
        <ProtectedRoute>
          <OnboardingWizard />
        </ProtectedRoute>
      } />
      
      {/* App Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="orders/*" element={<Orders />} />
        <Route path="inventory/*" element={<Inventory />} />
        <Route path="analytics/*" element={<Analytics />} />
        <Route path="settings/*" element={<Settings />} />
      </Route>
      
      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
