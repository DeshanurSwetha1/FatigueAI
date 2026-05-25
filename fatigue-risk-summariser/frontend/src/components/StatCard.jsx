export default function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="glass animate-slide-up" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#8b9cc8', marginBottom: 8 }}>{label}</p>
          <p style={{ fontFamily: 'Syne', fontSize: 36, fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
          {sub && <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#8b9cc8', marginTop: 6 }}>{sub}</p>}
        </div>
        {Icon && (
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1px solid ${color}30`,
          }}>
            <Icon size={22} color={color} />
          </div>
        )}
      </div>
    </div>
  )
}
