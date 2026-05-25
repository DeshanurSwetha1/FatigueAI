import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import AnalyzePage from './pages/AnalyzePage'
import HistoryPage from './pages/HistoryPage'
import LoadingSpinner from './components/LoadingSpinner'

function PrivateRoute({ children }) {
  const { isAuth, loading } = useAuth()
  if (loading) return <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}><LoadingSpinner /></div>
  return isAuth ? children : <Navigate to="/login" replace />
}

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 64px)', position: 'relative', zIndex: 1 }}>
        {children}
      </main>
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/dashboard" element={
        <PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>
      } />
      <Route path="/analyze" element={
        <PrivateRoute><Layout><AnalyzePage /></Layout></PrivateRoute>
      } />
      <Route path="/history" element={
        <PrivateRoute><Layout><HistoryPage /></Layout></PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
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
