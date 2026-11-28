import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import LevelMapPage from './pages/LevelMapPage'
import StudyPage from './pages/StudyPage'
import ErrorReviewPage from './pages/ErrorReviewPage'
import LevelTestPage from './pages/LevelTestPage'
import AdminPage from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100dvh' }}><div className="spinner" /></div>
  if (!user) return <Navigate to="/giris" replace />
  return children
}

function RequireAdmin({ children }) {
  const { isAdmin, loading } = useAuth()
  if (loading) return null
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100dvh' }}>
      <div className="spinner" />
    </div>
  )
  return (
    <Routes>
      <Route path="/giris" element={user && !user.isAnonymous ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<HomePage />} />
        <Route path="dil/:dilId" element={<LevelMapPage />} />
        <Route path="dil/:dilId/seviye/:seviye/calis" element={<StudyPage />} />
        <Route path="dil/:dilId/seviye/:seviye/sinav" element={<LevelTestPage />} />
        <Route path="hatalarim" element={<ErrorReviewPage />} />
      </Route>
      <Route path="/admin" element={<RequireAdmin><Layout /></RequireAdmin>}>
        <Route index element={<AdminPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

