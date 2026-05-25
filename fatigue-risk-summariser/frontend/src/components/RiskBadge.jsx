export default function RiskBadge({ level, size = 'md' }) {
  const cls = { High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' }[level] || ''
  const px = size === 'sm' ? '8px 12px' : size === 'lg' ? '10px 20px' : '8px 16px'
  const fs = size === 'sm' ? 11 : size === 'lg' ? 15 : 13

  return (
    <span className={cls} style={{
      padding: px, borderRadius: 999, fontFamily: 'Syne',
      fontWeight: 700, fontSize: fs, letterSpacing: '0.04em',
      textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 6,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
      {level}
    </span>
  )
}
