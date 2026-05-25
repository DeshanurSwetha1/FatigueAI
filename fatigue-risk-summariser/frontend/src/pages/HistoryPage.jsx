import { useEffect, useState } from 'react'
import { Search, Filter, ChevronDown, FileText, Calendar, User } from 'lucide-react'
import RiskBadge from '../components/RiskBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate, formatPct } from '../utils/helpers'
import api from '../utils/api'

export default function HistoryPage() {
  const [reports, setReports] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ risk_level: '', employee_id: '' })
  const [expanded, setExpanded] = useState(null)

  const fetchReports = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter.risk_level) params.risk_level = filter.risk_level
      if (filter.employee_id) params.employee_id = filter.employee_id
      const { data } = await api.get('/reports/', { params })
      setReports(data.reports || [])
      setTotal(data.total || 0)
    } catch(e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchReports() }, [filter])

  const toggle = (id) => setExpanded(e => e === id ? null : id)

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:16 }}>
        <div>
          <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, color:'#e8edf8' }}>Report History</h1>
          <p style={{ fontFamily:'DM Sans', color:'#8b9cc8', fontSize:14, marginTop:4 }}>
            {total} reports stored
          </p>
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ position:'relative' }}>
            <Filter size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#8b9cc8' }} />
            <select value={filter.risk_level}
              onChange={e => setFilter(f => ({...f, risk_level: e.target.value}))}
              style={{ padding:'10px 14px 10px 34px', borderRadius:10, fontSize:13,
                background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)',
                color:'#e8edf8', fontFamily:'DM Sans', cursor:'pointer' }}>
              <option value="">All Risk Levels</option>
              {['High','Medium','Low'].map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div style={{ position:'relative' }}>
            <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#8b9cc8' }} />
            <input value={filter.employee_id}
              onChange={e => setFilter(f => ({...f, employee_id: e.target.value}))}
              placeholder="Employee ID…"
              style={{ padding:'10px 14px 10px 34px', borderRadius:10, fontSize:13,
                background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)',
                color:'#e8edf8', fontFamily:'DM Sans', width:160 }} />
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading reports..." />
      ) : reports.length === 0 ? (
        <div className="glass" style={{ padding:48, textAlign:'center' }}>
          <FileText size={40} color="rgba(99,130,255,0.3)" style={{ margin:'0 auto 14px' }} />
          <p style={{ fontFamily:'Syne', color:'#8b9cc8', fontWeight:600 }}>No reports found</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {reports.map(report => {
            const id = report._id || report.id
            const isOpen = expanded === id
            return (
              <div key={id} className="glass" style={{ overflow:'hidden',
                border: isOpen ? '1px solid rgba(99,130,255,0.25)' : '1px solid rgba(99,130,255,0.12)' }}>
                {/* Row header */}
                <div onClick={() => toggle(id)} style={{ padding:'16px 20px', cursor:'pointer',
                  display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, minWidth:120 }}>
                    <User size={14} color="#8b9cc8" />
                    <span style={{ fontFamily:'JetBrains Mono', fontSize:13, color:'#e8edf8' }}>
                      {report.employee_id}
                    </span>
                  </div>
                  <RiskBadge level={report.risk_level} size="sm" />
                  <span style={{ fontFamily:'DM Sans', fontSize:13, color:'#8b9cc8' }}>
                    Probability: <strong style={{ color:'#e8edf8' }}>{formatPct(report.risk_probability)}</strong>
                  </span>
                  <div style={{ display:'flex', alignItems:'center', gap:6, marginLeft:'auto' }}>
                    <Calendar size={13} color="#8b9cc8" />
                    <span style={{ fontFamily:'DM Sans', fontSize:12, color:'#8b9cc8' }}>
                      {formatDate(report.created_at)}
                    </span>
                    <ChevronDown size={16} color="#8b9cc8"
                      style={{ transform: isOpen?'rotate(180deg)':'none', transition:'0.2s' }} />
                  </div>
                </div>

                {/* Expanded details */}
                {isOpen && (
                  <div style={{ padding:'0 20px 20px', borderTop:'1px solid rgba(99,130,255,0.1)' }}>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:12, marginTop:16 }}>
                      {[
                        ['Work Hours', `${report.work_hours}h`],
                        ['Sleep Duration', `${report.sleep_duration}h`],
                        ['Shift Type', report.shift_type],
                        ['Stress Level', `${report.stress_level}/10`],
                        ['Confidence', formatPct(report.confidence_score)],
                      ].map(([k,v]) => (
                        <div key={k} style={{ padding:'10px 14px', borderRadius:8,
                          background:'rgba(255,255,255,0.03)', border:'1px solid rgba(99,130,255,0.08)' }}>
                          <p style={{ fontFamily:'DM Sans', fontSize:11, color:'#8b9cc8', marginBottom:4 }}>{k}</p>
                          <p style={{ fontFamily:'Syne', fontSize:14, fontWeight:600, color:'#e8edf8' }}>{v}</p>
                        </div>
                      ))}
                    </div>

                    {report.summary && (
                      <div style={{ marginTop:16, padding:'14px 16px', borderRadius:10,
                        background:'rgba(99,130,255,0.05)', borderLeft:'3px solid #6382ff' }}>
                        <p style={{ fontFamily:'DM Sans', fontSize:12, color:'#8b9cc8', marginBottom:6 }}>AI SUMMARY</p>
                        <p style={{ fontFamily:'DM Sans', fontSize:13, lineHeight:1.6, color:'#b8c4e0' }}>
                          {report.summary}
                        </p>
                      </div>
                    )}

                    {report.key_factors?.length > 0 && (
                      <div style={{ marginTop:12 }}>
                        <p style={{ fontFamily:'DM Sans', fontSize:12, color:'#8b9cc8', marginBottom:8 }}>KEY FACTORS</p>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                          {report.key_factors.map((f,i) => (
                            <span key={i} style={{ padding:'5px 12px', borderRadius:999, fontSize:12,
                              fontFamily:'DM Sans', background:'rgba(99,130,255,0.1)',
                              border:'1px solid rgba(99,130,255,0.2)', color:'#8b9cc8' }}>{f}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
