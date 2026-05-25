export default function LoadingSpinner({ message = 'Processing...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 16, padding: 48 }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        border: '3px solid rgba(99,130,255,0.2)',
        borderTop: '3px solid #6382ff',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <p style={{ fontFamily: 'DM Sans', color: '#8b9cc8', fontSize: 14 }}>{message}</p>
    </div>
  )
}
