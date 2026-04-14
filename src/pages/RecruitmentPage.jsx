import { useState } from 'react'
import { useLeads, createLead, updateLeadStatus } from '../hooks/useData'
import {
  Card, CardHeader, StatCard, Badge, Button, Input, Select,
  Modal, Table, Alert, Spinner, EmptyState, C,
} from '../components/UI'

const PIPELINE_STAGES = [
  { key:'inquiry',   label:'Inquiry',        color:C.text3,  bg:'var(--surface3)' },
  { key:'followup',  label:'Follow-up',      color:C.blue,   bg:C.blueDim },
  { key:'interview', label:'Wawancara',       color:C.purple, bg:C.purpleDim },
  { key:'selected',  label:'Lolos Seleksi',  color:C.gold,   bg:C.goldDim },
  { key:'registered',label:'Terdaftar',      color:C.green,  bg:C.greenDim },
]

const LEAD_SOURCES = ['Instagram','TikTok','Google Ads','Referral','WhatsApp','Lainnya']

const STATUS_BADGE = {
  inquiry:    'gray', followup:'blue', interview:'purple',
  selected:   'gold', registered:'green', rejected:'red',
}

export default function RecruitmentPage() {
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting,setSubmitting]= useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({ name:'', phone:'', city:'', source:'', notes:'' })

  const { data: leads, loading, error, refetch } = useLeads({
    status: filter || undefined,
    search: search || undefined,
  })

  // Group by stage for kanban
  const byStage = (leads || []).reduce((acc, lead) => {
    const s = lead.status || 'inquiry'
    if (!acc[s]) acc[s] = []
    acc[s].push(lead)
    return acc
  }, {})

  async function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    if (!form.name || !form.phone) { setFormError('Nama dan nomor HP wajib diisi'); return }
    setSubmitting(true)
    try {
      await createLead({ ...form, status: 'inquiry' })
      setModalOpen(false)
      setForm({ name:'', phone:'', city:'', source:'', notes:'' })
      refetch()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatusChange(id, newStatus) {
    try {
      await updateLeadStatus(id, newStatus)
      refetch()
    } catch (err) {
      alert('Gagal update status: ' + err.message)
    }
  }

  const total    = leads?.length ?? 0
  const byStatus = s => (leads || []).filter(l => l.status === s).length

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>📋 Rekrutmen & Seleksi</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>
          Pipeline pendaftar — Batch 8 (Target: 20 siswa)
        </p>
      </div>

      {/* Stats */}
      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard label="Total Lead"       value={total}          accent="red"    icon="📋" change={`${byStatus('inquiry')} baru`} />
        <StatCard label="Wawancara"        value={byStatus('interview')} accent="purple" icon="🎤" />
        <StatCard label="Lolos Seleksi"    value={byStatus('selected')+byStatus('registered')} accent="gold" icon="✅" />
        <StatCard label="Terdaftar"        value={byStatus('registered')} accent="green" icon="🎓" change={`Target 20`} />
      </div>

      {/* Kanban pipeline */}
      <Card>
        <CardHeader
          title="Pipeline Rekrutmen"
          icon="🔄"
          action={
            <Button size="sm" onClick={() => setModalOpen(true)} icon="✚">
              Tambah Lead
            </Button>
          }
        />
        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:32 }}><Spinner /></div>
        ) : (
          <div style={{ display:'flex', gap:12, overflowX:'auto', paddingBottom:8 }}>
            {PIPELINE_STAGES.map(stage => {
              const items = byStage[stage.key] || []
              return (
                <div key={stage.key} style={{ flexShrink:0, width:180 }}>
                  <div style={{
                    padding:'8px 12px', borderRadius:'8px 8px 0 0',
                    background: stage.bg, display:'flex', alignItems:'center',
                    justifyContent:'space-between',
                  }}>
                    <span style={{ fontSize:10, fontWeight:700, letterSpacing:'.08em',
                      textTransform:'uppercase', color:stage.color }}>
                      {stage.label}
                    </span>
                    <span style={{ fontSize:10, fontWeight:700,
                      background:'rgba(255,255,255,.12)', color:'var(--text2)',
                      padding:'1px 7px', borderRadius:99 }}>
                      {items.length}
                    </span>
                  </div>
                  <div style={{
                    background:'var(--surface2)', border:'1px solid var(--border)',
                    borderTop:'none', borderRadius:'0 0 8px 8px',
                    padding:8, minHeight:80, display:'flex', flexDirection:'column', gap:6,
                  }}>
                    {items.length === 0 && (
                      <div style={{ fontSize:11, color:'var(--text3)', textAlign:'center', padding:'12px 0' }}>Kosong</div>
                    )}
                    {items.map(lead => (
                      <div key={lead.id} style={{
                        background:'var(--surface)', border:'1px solid var(--border2)',
                        borderRadius:6, padding:'8px 10px', cursor:'pointer',
                        transition:'all .15s',
                      }}
                      onMouseEnter={e=>{ e.currentTarget.style.borderColor=C.red; e.currentTarget.style.transform='translateX(2px)' }}
                      onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border2)'; e.currentTarget.style.transform='' }}
                      >
                        <div style={{ fontSize:12, fontWeight:600, marginBottom:2 }}>{lead.name}</div>
                        <div style={{ fontSize:10, color:'var(--text3)' }}>{lead.city || '—'} · {lead.source || '—'}</div>
                        {stage.key !== 'registered' && (
                          <select
                            value={lead.status}
                            onChange={e => handleStatusChange(lead.id, e.target.value)}
                            onClick={e => e.stopPropagation()}
                            style={{
                              marginTop:6, fontSize:9, width:'100%',
                              background:'var(--surface2)', border:'1px solid var(--border2)',
                              borderRadius:4, padding:'2px 4px', color:'var(--text2)',
                              cursor:'pointer', fontFamily:'var(--font)',
                            }}
                          >
                            {PIPELINE_STAGES.map(s => (
                              <option key={s.key} value={s.key}>{s.label}</option>
                            ))}
                            <option value="rejected">Ditolak</option>
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Table view */}
      <Card>
        <CardHeader
          title="Daftar Semua Lead"
          icon="📋"
          action={
            <Button variant="secondary" size="sm">Export CSV</Button>
          }
        />

        {/* Filters */}
        <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
          <div style={{
            flex:1, minWidth:160, display:'flex', alignItems:'center', gap:8,
            background:'var(--surface2)', border:'1px solid var(--border2)',
            borderRadius:8, padding:'8px 12px',
          }}>
            <span>🔍</span>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama atau kota..."
              style={{ background:'none', border:'none', outline:'none',
                color:'var(--text)', fontFamily:'var(--font)', fontSize:13, flex:1 }}
            />
          </div>
          {['', 'inquiry','followup','interview','selected','registered'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding:'7px 14px', borderRadius:8, fontSize:12, fontWeight:600,
                cursor:'pointer', fontFamily:'var(--font)', transition:'all .15s',
                background: filter===s ? C.redDim : 'var(--surface2)',
                color:       filter===s ? C.red    : 'var(--text2)',
                border:      filter===s ? `1px solid ${C.red}44` : '1px solid var(--border2)',
              }}
            >
              {s === '' ? 'Semua' : PIPELINE_STAGES.find(p=>p.key===s)?.label ?? s}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:32 }}><Spinner /></div>
        ) : error ? (
          <Alert type="error">{error}</Alert>
        ) : (
          <Table
            columns={[
              { key:'name',       label:'Nama',      primary:true },
              { key:'city',       label:'Asal' },
              { key:'source',     label:'Sumber' },
              { key:'phone',      label:'Kontak',    mono:true },
              { key:'created_at', label:'Tanggal',   mono:true,
                render: v => v ? new Date(v).toLocaleDateString('id-ID') : '—' },
              { key:'status',     label:'Status',
                render: v => <Badge variant={STATUS_BADGE[v] ?? 'gray'}>
                  {PIPELINE_STAGES.find(s=>s.key===v)?.label ?? v ?? 'Inquiry'}
                </Badge>
              },
              { key:'notes',      label:'Catatan',
                render: v => <span style={{ fontSize:11, color:'var(--text3)' }}>{v || '—'}</span> },
            ]}
            data={leads ?? []}
            emptyMessage="Belum ada data lead. Tambahkan lead baru dengan tombol di atas."
          />
        )}
      </Card>

      {/* Add Lead Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="✚ Tambah Lead Baru">
        {formError && <Alert type="error">{formError}</Alert>}
        <form onSubmit={handleCreate}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 12px' }}>
            <Input label="Nama Lengkap" value={form.name}   onChange={e=>setForm({...form,name:e.target.value})}   placeholder="Nama calon siswa" required icon="👤" />
            <Input label="No. HP / WA"  value={form.phone}  onChange={e=>setForm({...form,phone:e.target.value})}  placeholder="08xxxxxxxxxx"      required icon="📱" />
            <Input label="Kota Asal"    value={form.city}   onChange={e=>setForm({...form,city:e.target.value})}   placeholder="Jakarta"           icon="📍" />
            <Select label="Sumber Lead" value={form.source} onChange={e=>setForm({...form,source:e.target.value})}
              options={LEAD_SOURCES} placeholder="Pilih sumber" />
          </div>
          <Input label="Catatan" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Catatan tambahan..." />
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit" loading={submitting}>Simpan Lead</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
