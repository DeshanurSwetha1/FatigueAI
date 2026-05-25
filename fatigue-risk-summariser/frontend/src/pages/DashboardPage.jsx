import { useEffect, useState } from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { FileText, AlertTriangle, TrendingUp, CheckCircle, Activity } from 'lucide-react'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import api from '../utils/api'

const COLORS = ['#ef4444','#f59e0b','#22c55e']

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/metrics').then(r => setMetrics(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ padding: 40 }}><LoadingSpinner message="Loading dashboard..." /></div>
  if (!metrics) return <p style={{ padding: 40, color: '#8b9cc8' }}>Failed to load metrics</p>

  const { total_reports, high_risk, medium_risk, low_risk, recent_trend, risk_distribution } = metrics

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: '#e8edf8' }}>Overview Dashboard</h1>
        <p style={{ fontFamily: 'DM Sans', color: '#8b9cc8', fontSize: 14, marginTop: 6 }}>
          Real-time fatigue risk monitoring and analysis
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard label="Total Reports Analyzed" value={total_reports} icon={FileText} color="#6382ff" />
        <StatCard label="High Risk Cases" value={high_risk} icon={AlertTriangle} color="#ef4444"
          sub={`${Math.round(high_risk/Math.max(total_reports,1)*100)}% of total`} />
        <StatCard label="Medium Risk Cases" value={medium_risk} icon={Activity} color="#f59e0b" />
        <StatCard label="Low Risk Cases" value={low_risk} icon={CheckCircle} color="#22c55e" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Trend chart */}
        <div className="glass" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <TrendingUp size={18} color="#6382ff" />
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#e8edf8' }}>Reports Over Time</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={recent_trend}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8b9cc8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8b9cc8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#131d35', border: '1px solid rgba(99,130,255,0.2)', borderRadius: 8, fontFamily: 'DM Sans' }} />
              <Line type="monotone" dataKey="count" stroke="#6382ff" strokeWidth={2}
                dot={{ fill: '#6382ff', strokeWidth: 0, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Activity size={18} color="#6382ff" />
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#e8edf8' }}>Risk Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={risk_distribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                dataKey="value" paddingAngle={4}>
                {risk_distribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#131d35', border: '1px solid rgba(99,130,255,0.2)', borderRadius: 8 }} />
              <Legend formatter={v => <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#8b9cc8' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar chart */}
      <div className="glass" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <BarChart size={18} color="#6382ff" />
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#e8edf8' }}>Risk Level Breakdown</h3>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={[{ name: 'Risk Levels', High: high_risk, Medium: medium_risk, Low: low_risk }]}>
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#8b9cc8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#8b9cc8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#131d35', border: '1px solid rgba(99,130,255,0.2)', borderRadius: 8 }} />
            <Legend formatter={v => <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#8b9cc8' }}>{v}</span>} />
            <Bar dataKey="High" fill="#ef4444" radius={[6,6,0,0]} />
            <Bar dataKey="Medium" fill="#f59e0b" radius={[6,6,0,0]} />
            <Bar dataKey="Low" fill="#22c55e" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
