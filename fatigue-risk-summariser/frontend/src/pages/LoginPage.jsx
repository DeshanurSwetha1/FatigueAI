import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Brain, Eye, EyeOff, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Use demo@example.com / password123')
    } finally { setLoading(false) }
  }

  const fillDemo = () => setForm({ email: 'demo@example.com', password: 'password123' })

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 30% 20%, rgba(99,130,255,0.08) 0%, transparent 60%), var(--bg-primary)',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg,#6382ff,#a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', boxShadow: '0 0 40px rgba(99,130,255,0.4)',
          }}>
            <Brain size={32} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: '#e8edf8' }}>FatigueAI</h1>
          <p style={{ fontFamily: 'DM Sans', color: '#8b9cc8', fontSize: 14, marginTop: 6 }}>
            Fatigue Risk Narrative Summariser
          </p>
        </div>

        <div className="glass" style={{ padding: 36 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700, color: '#e8edf8', marginBottom: 24 }}>
            Sign in to your account
          </h2>

          {error && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '12px 16px',
              borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              marginBottom: 20 }}>
              <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#ef4444' }}>{error}</p>
            </div>
          )}

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#8b9cc8', marginBottom: 6, display: 'block' }}>Email</label>
              <input className="field" type="email" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                placeholder="you@example.com" required
                style={{ padding: '12px 16px', fontSize: 14 }} />
            </div>
            <div>
              <label style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#8b9cc8', marginBottom: 6, display: 'block' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input className="field" type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  placeholder="••••••••" required
                  style={{ padding: '12px 44px 12px 16px', fontSize: 14 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#8b9cc8',
                }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={loading}
              style={{ padding: '14px', fontSize: 15, marginTop: 8, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <button onClick={fillDemo} style={{
            width: '100%', marginTop: 12, padding: '11px',
            background: 'rgba(99,130,255,0.08)', border: '1px dashed rgba(99,130,255,0.3)',
            borderRadius: 10, cursor: 'pointer', fontFamily: 'DM Sans', fontSize: 13, color: '#6382ff',
          }}>
            Use Demo Account
          </button>

          <p style={{ textAlign: 'center', marginTop: 20, fontFamily: 'DM Sans', fontSize: 13, color: '#8b9cc8' }}>
            No account?{' '}
            <Link to="/signup" style={{ color: '#6382ff', textDecoration: 'none', fontWeight: 500 }}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
