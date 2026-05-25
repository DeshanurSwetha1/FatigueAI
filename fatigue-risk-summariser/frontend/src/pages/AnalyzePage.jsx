import { useState } from 'react'
import { Brain, Upload, Send, RotateCcw } from 'lucide-react'
import ResultCard from '../components/ResultCard'
import LoadingSpinner from '../components/LoadingSpinner'
import api from '../utils/api'

const SHIFT_TYPES = ['day','night','rotating','extended']

const defaultForm = {
  employee_id: '', work_hours: 8, sleep_duration: 7,
  shift_type: 'day', stress_level: 5,
  environmental_conditions: '', narrative_text: '',
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label style={{ fontFamily:'DM Sans',fontSize:13,color:'#8b9cc8',marginBottom:6,display:'block' }}>
        {label}
        {hint && <span style={{ color:'#6382ff',marginLeft:6,fontSize:11 }}>{hint}</span>}
      </label>
      {children}
    </div>
  )
}

function RangeField({ label, name, min, max, value, onChange, unit, color }) {
  return (
    <Field label={label} hint={`${value} ${unit}`}>
      <div style={{ display:'flex',alignItems:'center',gap:12 }}>
        <input type="range" min={min} max={max} value={value} name={name}
          onChange={onChange}
          style={{ flex:1,accentColor:color||'#6382ff',height:4 }} />
        <span style={{ fontFamily:'JetBrains Mono',fontSize:14,fontWeight:500,color:color||'#6382ff',
          minWidth:32,textAlign:'right' }}>{value}</span>
      </div>
    </Field>
  )
}

export default function AnalyzePage() {
  const [form, setForm] = useState(defaultForm)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const change = e => {
    const { name, value, type } = e.target
    setForm(f => ({ ...f, [name]: type === 'number' || type === 'range' ? Number(value) : value }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true); setResult(null)
    try {
      const { data } = await api.post('/predict-risk', form)
      setResult(data)
      setTimeout(() => document.getElementById('result-section')?.scrollIntoView({ behavior:'smooth' }), 100)
    } catch(err) {
      setError(err.response?.data?.detail || 'Analysis failed. Check if backend is running.')
    } finally { setLoading(false) }
  }

  const stressColor = form.stress_level >= 8 ? '#ef4444' : form.stress_level >= 6 ? '#f59e0b' : '#22c55e'
  const sleepColor = form.sleep_duration < 5 ? '#ef4444' : form.sleep_duration < 6 ? '#f59e0b' : '#22c55e'

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, color:'#e8edf8' }}>Fatigue Risk Analysis</h1>
        <p style={{ fontFamily:'DM Sans', color:'#8b9cc8', fontSize:14, marginTop:6 }}>
          Enter employee report data to get an instant AI-powered risk assessment
        </p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:28, alignItems:'start' }}>
        {/* Form */}
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="glass" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:15, color:'#e8edf8', marginBottom:18 }}>
              Employee Information
            </h3>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="Employee ID">
                <input className="field" name="employee_id" value={form.employee_id}
                  onChange={change} placeholder="e.g. EMP-001" required
                  style={{ padding:'11px 14px', fontSize:14 }} />
              </Field>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <RangeField label="Work Hours" name="work_hours" min={0} max={24}
                  value={form.work_hours} onChange={change} unit="hrs"
                  color={form.work_hours > 12 ? '#ef4444' : form.work_hours > 10 ? '#f59e0b' : '#6382ff'} />
                <RangeField label="Sleep Duration" name="sleep_duration" min={0} max={12}
                  value={form.sleep_duration} onChange={change} unit="hrs" color={sleepColor} />
              </div>

              <Field label="Shift Type">
                <select className="field" name="shift_type" value={form.shift_type} onChange={change}
                  style={{ padding:'11px 14px', fontSize:14 }}>
                  {SHIFT_TYPES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)} Shift</option>)}
                </select>
              </Field>

              <RangeField label="Stress Level" name="stress_level" min={1} max={10}
                value={form.stress_level} onChange={change} unit="/10" color={stressColor} />

              <Field label="Environmental Conditions">
                <input className="field" name="environmental_conditions" value={form.environmental_conditions}
                  onChange={change} placeholder="e.g. noisy, dim lighting, high temperature"
                  style={{ padding:'11px 14px', fontSize:14 }} />
              </Field>
            </div>
          </div>

          <div className="glass" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:15, color:'#e8edf8', marginBottom:14 }}>
              Fatigue Narrative
            </h3>
            <textarea className="field" name="narrative_text" value={form.narrative_text}
              onChange={change} required rows={6}
              placeholder="Describe fatigue symptoms, conditions, events… e.g. 'After three consecutive night shifts I feel extremely exhausted. Having difficulty focusing, making mistakes, dizzy spells…'"
              style={{ padding:'14px', fontSize:14, lineHeight:1.6, resize:'vertical' }} />
            <p style={{ fontFamily:'DM Sans', fontSize:11, color:'#8b9cc8', marginTop:6 }}>
              {form.narrative_text.length} chars · minimum 10 required
            </p>
          </div>

          {error && (
            <div style={{ padding:'12px 16px', borderRadius:10,
              background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.25)' }}>
              <p style={{ fontFamily:'DM Sans', fontSize:13, color:'#ef4444' }}>{error}</p>
            </div>
          )}

          <div style={{ display:'flex', gap:12 }}>
            <button className="btn-primary" type="submit" disabled={loading}
              style={{ flex:1, padding:'14px', fontSize:15,
                cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1,
                display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              <Brain size={18} />
              {loading ? 'Analyzing...' : 'Analyze Risk'}
            </button>
            <button type="button" onClick={() => { setForm(defaultForm); setResult(null); setError('') }}
              style={{ padding:'14px 20px', borderRadius:10, cursor:'pointer',
                background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)',
                color:'#8b9cc8', display:'flex', alignItems:'center', gap:6 }}>
              <RotateCcw size={16} />
            </button>
          </div>
        </form>

        {/* Result panel */}
        <div id="result-section">
          {loading && <div className="glass" style={{ padding:20 }}><LoadingSpinner message="Running AI analysis..." /></div>}
          {result && <ResultCard result={result} />}
          {!loading && !result && (
            <div className="glass" style={{ padding:48, textAlign:'center' }}>
              <Brain size={48} color="rgba(99,130,255,0.3)" style={{ margin:'0 auto 16px' }} />
              <p style={{ fontFamily:'Syne', fontSize:16, color:'#8b9cc8', fontWeight:600 }}>
                No analysis yet
              </p>
              <p style={{ fontFamily:'DM Sans', fontSize:13, color:'#4a5578', marginTop:8 }}>
                Fill in the form and click Analyze Risk to see the AI assessment here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
