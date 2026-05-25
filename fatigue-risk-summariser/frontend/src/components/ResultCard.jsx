import RiskBadge from './RiskBadge'
import { riskColor, formatPct } from '../utils/helpers'
import { AlertTriangle, CheckCircle, BookOpen, Lightbulb, Activity } from 'lucide-react'

export default function ResultCard({ result }) {
  if (!result) return null
  const { risk_level, risk_probability, confidence_score, summary, key_factors, recommendations } = result
  const color = riskColor(risk_level)

  return (
    <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Risk header */}
      <div className="glass" style={{ padding: 28, borderLeft: `4px solid ${color}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#8b9cc8', marginBottom: 10 }}>FATIGUE RISK ASSESSMENT</p>
            <RiskBadge level={risk_level} size="lg" />
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color }}>{formatPct(risk_probability)}</p>
              <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#8b9cc8' }}>Risk Probability</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: '#6382ff' }}>{formatPct(confidence_score)}</p>
              <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#8b9cc8' }}>Confidence</p>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 20, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)' }}>
          <div style={{
            height: '100%', borderRadius: 3, width: `${risk_probability * 100}%`,
            background: `linear-gradient(90deg, ${color}80, ${color})`,
            transition: 'width 1s ease',
            boxShadow: `0 0 8px ${color}60`,
          }} />
        </div>
      </div>

      {/* Summary */}
      <div className="glass" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <BookOpen size={18} color="#6382ff" />
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#e8edf8' }}>AI-Generated Summary</h3>
        </div>
        <p style={{ fontFamily: 'DM Sans', fontSize: 14, lineHeight: 1.7, color: '#b8c4e0', 
          background: 'rgba(99,130,255,0.05)', padding: 16, borderRadius: 10,
          borderLeft: '3px solid #6382ff' }}>
          {summary}
        </p>
      </div>

      {/* Key Factors */}
      <div className="glass" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Activity size={18} color={color} />
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#e8edf8' }}>Key Contributing Factors</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(key_factors || []).map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 8,
              background: `${color}0d`, border: `1px solid ${color}20` }}>
              <AlertTriangle size={14} color={color} />
              <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#c8d4f0' }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="glass" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Lightbulb size={18} color="#22c55e" />
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#e8edf8' }}>Recommendations</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(recommendations || []).map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10,
              padding: '10px 14px', borderRadius: 8,
              background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)' }}>
              <CheckCircle size={14} color="#22c55e" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#c8d4f0', lineHeight: 1.5 }}>{r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
