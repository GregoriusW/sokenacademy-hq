import { useState } from 'react'

// ── Design tokens (mirrors CSS vars for inline use) ───────────────────────────
export const C = {
  red:'#E53935', redSoft:'#FF6B6B', redDim:'rgba(229,57,53,.14)',
  gold:'#F5A623', goldDim:'rgba(245,166,35,.14)',
  green:'#00C896', greenDim:'rgba(0,200,150,.14)',
  blue:'#4A9EFF',  blueDim:'rgba(74,158,255,.14)',
  purple:'#A78BFA', purpleDim:'rgba(167,139,250,.14)',
  rose:'#FB7185',   roseDim:'rgba(251,113,133,.14)',
  surface:'#131929', surface2:'#1A2236', surface3:'#202C44',
  border:'#1E2D47',  border2:'#243552',
  text:'#F0F4FF', text2:'#8899BB', text3:'#4A5980',
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 20, color = C.red }) {
  return (
    <div className="animate-spin" style={{
      width: size, height: size, border: `2px solid ${color}33`,
      borderTopColor: color, borderRadius: '50%', display:'inline-block', flexShrink:0,
    }} />
  )
}

// ── Loading screen ────────────────────────────────────────────────────────────
export function LoadingScreen() {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', height:'100vh', gap:16, background:'var(--bg)' }}>
      <Spinner size={36} />
      <span style={{ color:'var(--text3)', fontSize:13 }}>Memuat…</span>
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style, className, padding = 20 }) {
  return (
    <div className={`animate-fade-up ${className||''}`} style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:'var(--radius)', padding, marginBottom: 20, ...style,
    }}>
      {children}
    </div>
  )
}

// ── Card header ───────────────────────────────────────────────────────────────
export function CardHeader({ title, icon, action }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:14, fontWeight:700 }}>
        {icon && <span>{icon}</span>}{title}
      </div>
      {action}
    </div>
  )
}

// ── Stat card ─────────────────────────────────────────────────────────────────
const accentColors = { red:C.red, gold:C.gold, green:C.green, blue:C.blue, purple:C.purple, rose:C.rose }

export function StatCard({ label, value, change, changeType = 'neutral', icon, accent = 'red' }) {
  const ac = accentColors[accent] || C.red
  return (
    <div className="animate-fade-up" style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:'var(--radius)', padding:18, position:'relative',
      overflow:'hidden', transition:'transform .18s, box-shadow .18s',
      cursor:'default',
    }}
    onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 32px rgba(0,0,0,.4)' }}
    onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
    >
      <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:ac }} />
      {icon && <div style={{ position:'absolute', top:16, right:16, fontSize:26, opacity:.15 }}>{icon}</div>}
      <div style={{ fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.08em', marginBottom:8 }}>{label}</div>
      <div style={{ fontSize:28, fontWeight:800, lineHeight:1, marginBottom:4, fontFamily:'var(--mono)' }}>{value}</div>
      {change && (
        <div style={{ fontSize:11, display:'flex', alignItems:'center', gap:4,
          color: changeType==='up' ? C.green : changeType==='down' ? C.red : C.text3 }}>
          {change}
        </div>
      )}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
const badgeVariants = {
  green:  { bg:C.greenDim,  color:C.green  },
  red:    { bg:C.redDim,    color:C.redSoft },
  gold:   { bg:C.goldDim,   color:C.gold   },
  blue:   { bg:C.blueDim,   color:C.blue   },
  purple: { bg:C.purpleDim, color:C.purple },
  gray:   { bg:'rgba(255,255,255,.07)', color:C.text3 },
  rose:   { bg:C.roseDim,   color:C.rose   },
}

export function Badge({ variant = 'gray', children, style }) {
  const v = badgeVariants[variant] || badgeVariants.gray
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:4,
      fontSize:10, fontWeight:600, padding:'3px 9px', borderRadius:99,
      background: v.bg, color: v.color, whiteSpace:'nowrap', ...style,
    }}>
      {children}
    </span>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({ children, onClick, variant='primary', size='md', disabled, loading, icon, style, type='button' }) {
  const sizes   = { sm:{ fontSize:11, padding:'5px 12px' }, md:{ fontSize:13, padding:'8px 16px' }, lg:{ fontSize:14, padding:'10px 20px' } }
  const variants = {
    primary:  { background:C.red,     color:'#fff',        border:'none' },
    secondary:{ background:C.surface2,color:'var(--text2)',border:`1px solid var(--border2)` },
    ghost:    { background:'transparent', color:C.blue,    border:`1px solid ${C.blue}44` },
    danger:   { background:C.redDim,  color:C.redSoft,     border:`1px solid ${C.redSoft}44` },
  }
  const v = variants[variant] || variants.primary
  const s = sizes[size] || sizes.md
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      style={{
        ...v, ...s, borderRadius:'var(--radius-sm)', fontFamily:'var(--font)',
        fontWeight:600, cursor: (disabled||loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled||loading) ? .6 : 1, display:'inline-flex',
        alignItems:'center', gap:6, transition:'all .15s', ...style,
      }}
      onMouseEnter={e=>{ if(!disabled&&!loading) e.currentTarget.style.opacity='.85' }}
      onMouseLeave={e=>{ e.currentTarget.style.opacity=(disabled||loading)?'.6':'1' }}
    >
      {loading ? <Spinner size={14} color={variant==='primary'?'#fff':C.blue} /> : icon}
      {children}
    </button>
  )
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, type='text', value, onChange, placeholder, error, icon, style, required, name }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ marginBottom:14, ...style }}>
      {label && (
        <label style={{ display:'block', fontSize:11, fontWeight:600, color:'var(--text3)',
          textTransform:'uppercase', letterSpacing:'.08em', marginBottom:6 }}>
          {label}{required && <span style={{ color:C.red }}>*</span>}
        </label>
      )}
      <div style={{ position:'relative', display:'flex', alignItems:'center' }}>
        {icon && <span style={{ position:'absolute', left:10, fontSize:14, opacity:.6 }}>{icon}</span>}
        <input name={name} type={type} value={value} onChange={onChange}
          placeholder={placeholder} required={required}
          onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
          style={{
            width:'100%', background:'var(--surface2)', border:`1px solid ${error?C.red:focused?C.blue:'var(--border2)'}`,
            borderRadius:'var(--radius-sm)', padding: icon ? '9px 12px 9px 32px' : '9px 12px',
            color:'var(--text)', fontFamily:'var(--font)', fontSize:13, outline:'none',
            transition:'border-color .15s',
          }}
        />
      </div>
      {error && <div style={{ fontSize:11, color:C.red, marginTop:4 }}>{error}</div>}
    </div>
  )
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ label, value, onChange, options, placeholder, required, style }) {
  return (
    <div style={{ marginBottom:14, ...style }}>
      {label && (
        <label style={{ display:'block', fontSize:11, fontWeight:600, color:'var(--text3)',
          textTransform:'uppercase', letterSpacing:'.08em', marginBottom:6 }}>
          {label}{required && <span style={{ color:C.red }}>*</span>}
        </label>
      )}
      <select value={value} onChange={onChange} required={required}
        style={{
          width:'100%', background:'var(--surface2)', border:'1px solid var(--border2)',
          borderRadius:'var(--radius-sm)', padding:'9px 12px', color:'var(--text)',
          fontFamily:'var(--font)', fontSize:13, outline:'none', cursor:'pointer',
        }}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
    </div>
  )
}

// ── Textarea ──────────────────────────────────────────────────────────────────
export function Textarea({ label, value, onChange, placeholder, rows = 3, style }) {
  return (
    <div style={{ marginBottom:14, ...style }}>
      {label && (
        <label style={{ display:'block', fontSize:11, fontWeight:600, color:'var(--text3)',
          textTransform:'uppercase', letterSpacing:'.08em', marginBottom:6 }}>
          {label}
        </label>
      )}
      <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        style={{
          width:'100%', background:'var(--surface2)', border:'1px solid var(--border2)',
          borderRadius:'var(--radius-sm)', padding:'9px 12px', color:'var(--text)',
          fontFamily:'var(--font)', fontSize:13, outline:'none', resize:'vertical',
        }}
      />
    </div>
  )
}

// ── Progress bar ──────────────────────────────────────────────────────────────
export function ProgressBar({ label, value, max = 100, color = C.green, showValue = true }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:5 }}>
        <span style={{ color:'var(--text2)' }}>{label}</span>
        {showValue && <span style={{ fontWeight:600, fontFamily:'var(--mono)', color }}>{value}{max===100?'%':''}</span>}
      </div>
      <div style={{ height:6, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:99,
          transition:'width 1s cubic-bezier(.4,0,.2,1)' }} />
      </div>
    </div>
  )
}

// ── Table ─────────────────────────────────────────────────────────────────────
export function Table({ columns, data, emptyMessage = 'Tidak ada data' }) {
  if (!data || data.length === 0) {
    return <div style={{ textAlign:'center', padding:32, color:'var(--text3)', fontSize:13 }}>{emptyMessage}</div>
  }
  return (
    <div style={{ overflowX:'auto' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12.5 }}>
        <thead>
          <tr style={{ borderBottom:'1px solid var(--border2)' }}>
            {columns.map(col => (
              <th key={col.key} style={{
                padding:'8px 12px', textAlign: col.align || 'left',
                fontSize:10, textTransform:'uppercase', letterSpacing:'.1em',
                color:'var(--text3)', fontWeight:600, whiteSpace:'nowrap',
              }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id ?? i}
              style={{ borderBottom:'1px solid rgba(30,45,71,.5)', transition:'background .12s', cursor: row.onClick ? 'pointer' : 'default' }}
              onClick={row.onClick}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,.02)'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}
            >
              {columns.map(col => (
                <td key={col.key} style={{
                  padding:'10px 12px', verticalAlign:'middle',
                  color: col.primary ? 'var(--text)' : 'var(--text2)',
                  fontWeight: col.primary ? 500 : 400,
                  textAlign: col.align || 'left',
                  fontFamily: col.mono ? 'var(--mono)' : 'inherit',
                }}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null
  return (
    <div className="animate-fade-in" style={{
      position:'fixed', inset:0, zIndex:1000,
      background:'rgba(0,0,0,.6)', backdropFilter:'blur(4px)',
      display:'flex', alignItems:'center', justifyContent:'center', padding:16,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="animate-fade-up" style={{
        background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:'var(--radius)', width:'100%', maxWidth:width,
        maxHeight:'90vh', overflow:'auto',
      }}>
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'16px 20px', borderBottom:'1px solid var(--border)',
          position:'sticky', top:0, background:'var(--surface)', zIndex:1,
        }}>
          <div style={{ fontSize:15, fontWeight:700 }}>{title}</div>
          <button onClick={onClose} style={{
            background:'none', border:'none', color:'var(--text3)',
            fontSize:18, cursor:'pointer', lineHeight:1, padding:'0 4px',
          }}>✕</button>
        </div>
        <div style={{ padding:20 }}>{children}</div>
      </div>
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div style={{ textAlign:'center', padding:'40px 20px' }}>
      <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
      <div style={{ fontSize:15, fontWeight:600, marginBottom:6 }}>{title}</div>
      {message && <div style={{ fontSize:13, color:'var(--text3)', marginBottom:16 }}>{message}</div>}
      {action}
    </div>
  )
}

// ── Alert / Toast ─────────────────────────────────────────────────────────────
export function Alert({ type = 'info', children }) {
  const styles = {
    error:   { bg:C.redDim,    color:C.redSoft, icon:'⚠️' },
    success: { bg:C.greenDim,  color:C.green,   icon:'✅' },
    warning: { bg:C.goldDim,   color:C.gold,    icon:'⚡' },
    info:    { bg:C.blueDim,   color:C.blue,    icon:'ℹ️' },
  }
  const s = styles[type] || styles.info
  return (
    <div style={{
      display:'flex', gap:10, alignItems:'flex-start',
      background:s.bg, borderRadius:'var(--radius-sm)', padding:'12px 14px',
      marginBottom:16, fontSize:13, color:s.color, lineHeight:1.5,
    }}>
      <span>{s.icon}</span><span>{children}</span>
    </div>
  )
}

// ── Score color helper ────────────────────────────────────────────────────────
export function scoreColor(v) {
  if (v >= 80) return C.green
  if (v >= 70) return C.blue
  if (v >= 60) return C.gold
  return C.red
}

export function scoreBadge(v) {
  if (v >= 80) return 'green'
  if (v >= 70) return 'blue'
  if (v >= 60) return 'gold'
  return 'red'
}
