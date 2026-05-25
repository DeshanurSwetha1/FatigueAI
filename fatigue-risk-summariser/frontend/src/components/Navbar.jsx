import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, FileText, History, LogOut, Brain, Bell, User } from 'lucide-react'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analyze',   label: 'Analyze',   icon: Brain },
  { to: '/history',   label: 'History',   icon: History },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav style={{
      background: 'rgba(13,19,38,0.95)',
      borderBottom: '1px solid rgba(99,130,255,0.12)',
      backdropFilter: 'blur(20px)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        
        {/* Logo */}
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg,#6382ff,#a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(99,130,255,0.4)',
          }}>
            <Brain size={20} color="white" />
          </div>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: '#e8edf8' }}>
            FatigueAI
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', gap: 4 }}>
          {nav.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to
            return (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '8px 16px', borderRadius: 8, textDecoration: 'none',
                fontFamily: 'DM Sans', fontWeight: 500, fontSize: 14,
                color: active ? '#6382ff' : '#8b9cc8',
                background: active ? 'rgba(99,130,255,0.12)' : 'transparent',
                transition: 'all 0.2s',
              }}>
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </div>

        {/* User menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 12px', borderRadius: 8,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,130,255,0.1)' }}>
            <User size={15} color="#8b9cc8" />
            <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#8b9cc8' }}>
              {user?.name || 'User'}
            </span>
          </div>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 8, cursor: 'pointer',
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            color: '#ef4444', fontFamily: 'DM Sans', fontSize: 13, fontWeight: 500,
            transition: 'all 0.2s',
          }}>
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
