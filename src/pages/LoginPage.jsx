import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Input, Button, Alert, C } from '../components/UI'

export default function LoginPage() {
  const { signIn, ROLE_LABELS } = useAuth()
  const navigate  = useNavigate()
  const [email,   setEmail]   = useState('')
  const [password,setPassword]= useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa email dan password Anda.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center',
      justifyContent:'center', background:'var(--bg)',
      padding:16, position:'relative', overflow:'hidden',
    }}>
      {/* Background decoration */}
      <div style={{
        position:'absolute', top:-100, right:-100,
        width:400, height:400, borderRadius:'50%',
        background:`radial-gradient(circle, ${C.redDim} 0%, transparent 70%)`,
        pointerEvents:'none',
      }} />
      <div style={{
        position:'absolute', bottom:-80, left:-80,
        width:300, height:300, borderRadius:'50%',
        background:`radial-gradient(circle, rgba(74,158,255,.08) 0%, transparent 70%)`,
        pointerEvents:'none',
      }} />

      <div className="animate-fade-up" style={{
        width:'100%', maxWidth:400,
        background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:'var(--radius)', padding:32,
        boxShadow:'0 24px 64px rgba(0,0,0,.5)',
      }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{
            width:52, height:52, background:C.red, borderRadius:14,
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            fontSize:22, fontWeight:800, color:'#fff', marginBottom:12,
            boxShadow:`0 8px 24px ${C.redDim}`,
          }}>SA</div>
          <div style={{ fontSize:20, fontWeight:700, marginBottom:4 }}>SokenAcademy HQ</div>
          <div style={{ fontSize:13, color:'var(--text3)' }}>
            Masuk untuk mengakses dashboard
          </div>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="nama@sokenacademy.id"
            icon="📧"
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            icon="🔒"
            required
          />

          <Button type="submit" loading={loading} style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
            Masuk
          </Button>
        </form>

        {/* Role legend */}
        <div style={{
          marginTop:24, padding:'14px', background:'var(--surface2)',
          borderRadius:'var(--radius-sm)', border:'1px solid var(--border)',
        }}>
          <div style={{ fontSize:10, textTransform:'uppercase', letterSpacing:'.1em',
            color:'var(--text3)', marginBottom:8, fontWeight:600 }}>
            Role yang tersedia
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'4px 12px' }}>
            {Object.entries(ROLE_LABELS).map(([key, label]) => (
              <div key={key} style={{ fontSize:11, color:'var(--text2)', display:'flex', gap:5, alignItems:'center' }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:C.red, flexShrink:0 }} />
                {label}
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign:'center', marginTop:16, fontSize:11, color:'var(--text3)' }}>
          Lupa password? Hubungi Admin HO untuk reset akun.
        </div>
      </div>
    </div>
  )
}
