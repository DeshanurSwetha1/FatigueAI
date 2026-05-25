import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Brain, AlertCircle } from 'lucide-react'

export default function SignupPage() {
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signup } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signup(form.name, form.email, form.password)
      navigate('/dashboard')
    } catch(err) {
      setError(err.response?.data?.detail || 'Signup failed')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 70% 80%, rgba(167,139,250,0.06) 0%, transparent 60%), var(--bg-primary)',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg,#6382ff,#a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px', boxShadow: '0 0 32px rgba(99,130,255,0.4)',
          }}>
            <Brain size={28} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800, color: '#e8edf8' }}>Create Account</h1>
          <p style={{ fontFamily: 'DM Sans', color: '#8b9cc8', fontSize: 13, marginTop: 4 }}>Join the FatigueAI platform</p>
        </div>
        <div className="glass" style={{ padding: 32 }}>
          {error && (
            <div style={{ display:'flex',gap:8,padding:'12px 16px',borderRadius:10,
              background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',marginBottom:16 }}>
              <AlertCircle size={15} color="#ef4444" />
              <p style={{ fontFamily:'DM Sans',fontSize:13,color:'#ef4444' }}>{error}</p>
            </div>
          )}
          <form onSubmit={submit} style={{ display:'flex',flexDirection:'column',gap:14 }}>
            {[
              { key:'name', label:'Full Name', type:'text', ph:'John Doe' },
              { key:'email', label:'Email', type:'email', ph:'you@example.com' },
              { key:'password', label:'Password', type:'password', ph:'Min 6 chars' },
            ].map(({key,label,type,ph}) => (
              <div key={key}>
                <label style={{ fontFamily:'DM Sans',fontSize:13,color:'#8b9cc8',marginBottom:6,display:'block' }}>{label}</label>
                <input className="field" type={type} value={form[key]} placeholder={ph}
                  onChange={e=>setForm({...form,[key]:e.target.value})} required
                  style={{ padding:'12px 16px',fontSize:14 }} />
              </div>
            ))}
            <button className="btn-primary" type="submit" disabled={loading}
              style={{ padding:14,fontSize:15,marginTop:6,cursor:loading?'not-allowed':'pointer',opacity:loading?0.7:1 }}>
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign:'center',marginTop:18,fontFamily:'DM Sans',fontSize:13,color:'#8b9cc8' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'#6382ff',textDecoration:'none',fontWeight:500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
