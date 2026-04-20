import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBatch } from '../context/BatchContext'
import { C } from './UI'

const NAV = [
  { group: 'Overview',       items: [{ to:'/dashboard',  icon:'⬛', label:'Dashboard',        module:'overview'    }] },
  { group: 'Operasional',    items: [
    { to:'/recruitment',      icon:'📋', label:'Rekrutmen',           module:'recruitment'  },
    { to:'/learning',         icon:'🎌', label:'Pembelajaran',         module:'learning'     },
    { to:'/weekly-reports',   icon:'📊', label:'Laporan Mingguan',     module:'weekly'       },
  ]},
  { group: 'Siswa',          items: [
    { to:'/students',         icon:'👤', label:'Profil Siswa',         module:'students'     },
    { to:'/alumni',           icon:'🌏', label:'Tracking Alumni',      module:'alumni'       },
  ]},
  { group: 'Dokumentasi',    items: [{ to:'/events', icon:'📷', label:'Event Documentation', module:'events' }] },
  { group: 'Monitoring',     items: [{ to:'/kpi',    icon:'🎯', label:'KPI per Role',         module:'kpi'    }] },
  { group: 'Account',        items: [{ to:'/profile', icon:'👤', label:'Profile',             module:'profile' }] },
]

export function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { batches, selectedBatch, setSelectedBatchId, loading: batchLoading } = useBatch()
  const { profile, signOut, ROLE_LABELS, can } = useAuth()
  const location = useLocation()

  const pageLabel = NAV
    .flatMap(g => g.items)
    .find(i => location.pathname.startsWith(i.to))?.label ?? 'Dashboard'

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,.5)',
          zIndex:99, display:'block',
        }} className="animate-fade-in" />
      )}

      {/* ── SIDEBAR ──────────────────────────────────────────────────── */}
      <aside style={{
        width:240, flexShrink:0, background:'var(--surface)',
        borderRight:'1px solid var(--border)', display:'flex',
        flexDirection:'column', position:'fixed', top:0, left:0,
        height:'100vh', zIndex:100, overflowY:'auto',
        transform: sidebarOpen ? 'translateX(0)' : undefined,
        transition:'transform .3s cubic-bezier(.4,0,.2,1)',
      }} id="sidebar">

        {/* Logo */}
        <div style={{
          padding:'20px 16px', borderBottom:'1px solid var(--border)',
          display:'flex', alignItems:'center', gap:10, flexShrink:0,
        }}>
          <div style={{
            width:34, height:34, background:C.red, borderRadius:8,
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:14, fontWeight:800, color:'#fff', flexShrink:0,
          }}>SA</div>
          <div>
            <div style={{ fontSize:15, fontWeight:700, lineHeight:1.2 }}>SokenAcademy</div>
            <div style={{ fontSize:10, color:'var(--text3)', letterSpacing:'.06em', marginTop:1 }}>HQ Dashboard</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'12px 10px', overflowY:'auto' }}>
          {NAV.map(group => {
            const visibleItems = group.items.filter(item => can(item.module))
            if (!visibleItems.length) return null
            return (
              <div key={group.group}>
                <div style={{ fontSize:9, letterSpacing:'0.14em', textTransform:'uppercase',
                  color:'var(--text3)', padding:'8px 8px 5px', marginTop:8 }}>
                  {group.group}
                </div>
                {visibleItems.map(item => (
                  <NavLink key={item.to} to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    style={({ isActive }) => ({
                      display:'flex', alignItems:'center', gap:10,
                      padding:'9px 10px', borderRadius:8, cursor:'pointer',
                      transition:'all .15s', textDecoration:'none', marginBottom:2,
                      fontSize:13, fontWeight:500,
                      color: isActive ? C.red : 'var(--text2)',
                      background: isActive ? C.redDim : 'transparent',
                      border: isActive ? `1px solid ${C.red}33` : '1px solid transparent',
                    })}
                  >
                    <span style={{ fontSize:16, width:20, textAlign:'center', flexShrink:0 }}>{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        {/* User card */}
        <div style={{ padding:'12px 10px', borderTop:'1px solid var(--border)', flexShrink:0 }}>
          <div style={{
            display:'flex', alignItems:'center', gap:10, padding:10,
            background:'var(--surface2)', borderRadius:8,
          }}>
            <div style={{
              width:32, height:32, borderRadius:'50%', background:C.red,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:12, fontWeight:700, color:'#fff', flexShrink:0,
            }}>
              {profile?.full_name?.charAt(0) ?? 'U'}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:12, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {profile?.full_name ?? 'User'}
              </div>
              <div style={{ fontSize:10, color:'var(--text3)' }}>
                {ROLE_LABELS[profile?.role] ?? profile?.role}
              </div>
            </div>
            <button onClick={signOut}
              title="Sign out"
              style={{ background:'none', border:'none', color:'var(--text3)',
                cursor:'pointer', fontSize:14, padding:4, transition:'color .15s' }}
              onMouseEnter={e=>e.currentTarget.style.color=C.red}
              onMouseLeave={e=>e.currentTarget.style.color='var(--text3)'}
            >⏻</button>
          </div>
        </div>
      </aside>

      {/* ── RIGHT SIDE ───────────────────────────────────────────────── */}
      <div style={{ marginLeft:240, flex:1, display:'flex', flexDirection:'column', minWidth:0,
        /* mobile override handled via media */ }}>

        {/* Topbar */}
        <header style={{
          position:'sticky', top:0, zIndex:90,
          background:'rgba(11,15,26,.9)', backdropFilter:'blur(12px)',
          borderBottom:'1px solid var(--border)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'0 24px', height:60, gap:12,
        }}>
          {/* Hamburger (mobile) */}
          <button onClick={() => setSidebarOpen(o=>!o)}
            style={{ background:'none', border:'none', color:'var(--text)',
              fontSize:20, cursor:'pointer', display:'none', padding:4 }}
            id="menuBtn">☰</button>

          <div style={{ fontSize:13, color:'var(--text2)' }}>
            Dashboard <span style={{ color:'var(--text)', fontWeight:600 }}>/ {pageLabel}</span>
          </div>

          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            {batchLoading ? (
              <div style={{ background:'var(--surface2)', border:'1px solid var(--border2)',
                color:'var(--text2)', fontSize:11, padding:'5px 12px',
                borderRadius:99, fontFamily:'var(--mono)' }}>
                Loading batches...
              </div>
            ) : selectedBatch ? (
              <div style={{ background:'var(--surface2)', border:'1px solid var(--border2)',
                color:'var(--text2)', fontSize:11, padding:'5px 12px',
                borderRadius:99, fontFamily:'var(--mono)' }}>
                <span style={{ color:C.green, marginRight:4 }}>●</span>{selectedBatch.name} · Day {Math.floor((new Date() - new Date(selectedBatch.start_date)) / (1000 * 60 * 60 * 24)) + 1}
              </div>
            ) : (
              <div style={{ background:'var(--surface2)', border:'1px solid var(--border2)',
                color:'var(--text2)', fontSize:11, padding:'5px 12px',
                borderRadius:99, fontFamily:'var(--mono)' }}>
                No batch selected
              </div>
            )}
            {batches.length > 1 && (
              <select
                value={selectedBatch?.id || ''}
                onChange={e => setSelectedBatchId(e.target.value)}
                style={{
                  background:'var(--surface2)', border:'1px solid var(--border2)',
                  color:'var(--text2)', fontSize:11, padding:'5px 8px',
                  borderRadius:6, fontFamily:'var(--font)', cursor:'pointer'
                }}
              >
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            )}
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex:1, padding:24, minHeight:'calc(100vh - 60px)' }}>
          {children}
        </main>
      </div>

      {/* Responsive CSS */}
      <style>{`
        @media (max-width: 768px) {
          #sidebar {
            transform: ${sidebarOpen ? 'translateX(0)' : 'translateX(-240px)'} !important;
          }
          #menuBtn { display: flex !important; }
          main { padding: 16px !important; }
          div[style*="margin-left: 240px"] { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  )
}
