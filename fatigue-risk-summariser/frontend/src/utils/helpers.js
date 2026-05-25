export const riskColor = (level) => {
  const map = { High: '#ef4444', Medium: '#f59e0b', Low: '#22c55e' }
  return map[level] || '#8b9cc8'
}

export const riskBadgeClass = (level) => {
  const map = { High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' }
  return map[level] || ''
}

export const formatDate = (d) => {
  if (!d) return 'N/A'
  return new Date(d).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })
}

export const formatPct = (n) => `${Math.round((n || 0) * 100)}%`
