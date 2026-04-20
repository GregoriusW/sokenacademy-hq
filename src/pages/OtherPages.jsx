// ─────────────────────────────────────────────────────────────────────────────
// Stub pages — each to be expanded into full modules
// ─────────────────────────────────────────────────────────────────────────────

import { Card, CardHeader, StatCard, Badge, Button,
  ProgressBar, Table, EmptyState, C, scoreColor, scoreBadge } from '../components/UI'
import { useStudents, useJournals, submitJournal,
  useWeeklyReports, useAlumni, updateAlumniStatus, useEvents, useOverviewStats, useAttendance } from '../hooks/useData'
import { useBatch } from '../context/BatchContext'
import { useState } from 'react'

// ── DASHBOARD OVERVIEW ────────────────────────────────────────────────────────
export function DashboardPage() {
  const { selectedBatchId, selectedBatch } = useBatch()
  const { data: stats, loading } = useOverviewStats(selectedBatchId)
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Selamat datang 👋</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>Batch 7 berjalan — Hari ke-14 dari 22 · LPK Sakura × SokenAcademy</p>
      </div>
      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard label="Siswa Aktif"    value="18"   accent="gold"   icon="👥" change="Batch 7 · 18/20 hadir" />
        <StatCard label="Tingkat Lulus"  value="87%"  accent="green"  icon="📈" change="▲ 4% vs Batch 6" changeType="up" />
        <StatCard label="Nilai Rata-rata"value="76.4" accent="blue"   icon="🏆" change="▲ 2.1 vs Batch 6" changeType="up" />
        <StatCard label="Lead Aktif"     value="47"   accent="red"    icon="📋" change="▲ 12 minggu ini" changeType="up" />
        <StatCard label="Alumni Placed"  value="34"   accent="purple" icon="🌏" change="▲ 6 bulan ini" changeType="up" />
        <StatCard label="Perlu Perhatian"value="3"    accent="rose"   icon="⚠️" change="Siswa di bawah KKM" changeType="down" />
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        <Card>
          <CardHeader title="KPI Ringkas Batch 7" icon="🎯" />
          <ProgressBar label="Kehadiran Siswa"        value={91} color={C.green}  />
          <ProgressBar label="Jurnal Harian Terkirim" value={93} color={C.green}  />
          <ProgressBar label="Laporan Mingguan"       value={80} color={C.gold}   />
          <ProgressBar label="Can-Do Tercapai"        value={78} color={C.blue}   />
          <ProgressBar label="QA Audit Selesai"       value={40} color={C.red}    />
        </Card>
        <Card>
          <CardHeader title="Aktivitas Terbaru" icon="📅" />
          {[
            { dot:C.green,  title:'Laporan Minggu 2 diterima', sub:'Sensei Rika — Batch 7',     time:'Hari ini 19:45' },
            { dot:C.gold,   title:'QA Observasi dijadwalkan',   sub:'Besok 10:00',               time:'Kemarin 15:20' },
            { dot:C.blue,   title:'3 Alumni placement baru',    sub:'Osaka, Toyota City',        time:'2 hari lalu' },
            { dot:C.red,    title:'12 lead baru Batch 8',       sub:'Via Instagram Ads',         time:'3 hari lalu' },
          ].map((a,i) => (
            <div key={i} style={{ display:'flex', gap:10, padding:'8px 0',
              borderBottom: i<3?'1px solid rgba(30,45,71,.5)':'' }}>
              <div style={{ width:8,height:8,borderRadius:'50%',background:a.dot,marginTop:4,flexShrink:0 }} />
              <div>
                <div style={{ fontSize:12,fontWeight:600 }}>{a.title}</div>
                <div style={{ fontSize:11,color:'var(--text3)' }}>{a.sub}</div>
                <div style={{ fontSize:10,color:'var(--text3)',fontFamily:'var(--mono)',marginTop:2 }}>{a.time}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

// ── LEARNING ─────────────────────────────────────────────────────────────────
export function LearningPage() {
  const { selectedBatchId, selectedBatch } = useBatch()
  const { data: students, loading: studentsLoading } = useStudents(selectedBatchId)
  const { data: attendance, loading: attendanceLoading } = useAttendance(selectedBatchId, new Date().toISOString().split('T')[0])
  if (!selectedBatch) return <div>Please select a batch</div>

  const SCHEDULE = [
    { time:'08:30–08:55', session:'朝礼',    topic:'Drill 第12課 + Review',  status:'done'    },
    { time:'09:00–10:55', session:'文法',    topic:'V-ませんか、V-ましょう',  status:'done'    },
    { time:'11:00–11:55', session:'読解',    topic:'Brosur festival + dialog', status:'done'   },
    { time:'13:00–13:55', session:'聴解',    topic:'Audio 第12課 Irodori',    status:'active'  },
    { time:'14:00–14:55', session:'会話',    topic:'Roleplay ajakan & jadwal', status:'pending'},
    { time:'15:00–15:55', session:'Activity','topic':'Simulasi 飲み会 planning','status':'pending'},
  ]
  const STATUS_CFG = { done:{ badge:'green',label:'✓ Selesai' }, active:{ badge:'blue',label:'🔵 Berlangsung' }, pending:{ badge:'gray',label:'Menunggu' } }

  const presentCount = attendance?.filter(a => a.status === 'hadir').length || 0
  const totalStudents = students?.length || 0

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>🎌 Pelaksanaan Pembelajaran</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>{selectedBatch.name} — Hari ke-{Math.floor((new Date() - new Date(selectedBatch.start_date)) / (1000 * 60 * 60 * 24)) + 1} · 第12課: Ajakan & Jadwal</p>
      </div>
      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard label="Hari Berjalan"   value={`${Math.floor((new Date() - new Date(selectedBatch.start_date)) / (1000 * 60 * 60 * 24)) + 1}/${Math.floor((new Date(selectedBatch.end_date || selectedBatch.start_date) - new Date(selectedBatch.start_date)) / (1000 * 60 * 60 * 24)) + 1}`} accent="gold"   icon="📅" change="63.6% selesai" />
        <StatCard label="Hadir Hari Ini"  value={`${presentCount}/${totalStudents}`} accent="green"  icon="✅" change={`${totalStudents - presentCount} izin sakit`}  />
        <StatCard label="Pelajaran"       value="第12課" accent="blue"   icon="📖" change="Ajakan & Jadwal"/>
        <StatCard label="Can-Do Rate"     value="78%"   accent="purple" icon="🎯" change="▲ rata-rata" changeType="up"/>
      </div>
      <Card>
        <CardHeader title="Jadwal Harian — Senin, 13 Apr 2026" icon="📅" />
        <Table
          columns={[
            { key:'time',    label:'Waktu',   mono:true },
            { key:'session', label:'Sesi',    primary:true },
            { key:'topic',   label:'Topik'   },
            { key:'status',  label:'Status',
              render: v => <Badge variant={STATUS_CFG[v].badge}>{STATUS_CFG[v].label}</Badge> },
          ]}
          data={SCHEDULE.map((s,i)=>({...s,id:i}))}
        />
      </Card>
    </div>
  )
}

// ── WEEKLY REPORTS ────────────────────────────────────────────────────────────
export function WeeklyReportsPage() {
  const { selectedBatchId, selectedBatch } = useBatch()
  const { data: reports, loading } = useWeeklyReports(selectedBatchId)
  const [week, setWeek] = useState(1)
  if (!selectedBatch) return <div>Please select a batch</div>

  const DUMMY = [
    { id:1, name:'Wulandari S.', hadir:'7/7', grammar:90, listening:92, speaking:88, reading:94, tugas:95, avg:91.8, status:'excellent' },
    { id:2, name:'Reza F.',      hadir:'7/7', grammar:82, listening:78, speaking:80, reading:85, tugas:88, avg:82.6, status:'good'      },
    { id:3, name:'Nurul Aini',   hadir:'6/7', grammar:75, listening:70, speaking:76, reading:72, tugas:80, avg:74.6, status:'good'      },
    { id:4, name:'Ahmad Fauzi',  hadir:'5/7', grammar:62, listening:54, speaking:60, reading:58, tugas:65, avg:59.8, status:'remedial'  },
    { id:5, name:'Siti Rahayu',  hadir:'7/7', grammar:70, listening:72, speaking:58, reading:68, tugas:75, avg:68.6, status:'watch'     },
  ]
  const STATUS_LABEL = { excellent:'Baik Sekali', good:'Baik', watch:'Perhatian', remedial:'Remedial' }
  const STATUS_BADGE = { excellent:'green', good:'blue', watch:'gold', remedial:'red' }

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>📊 Laporan Mingguan</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>{selectedBatch.name} · Sensei: Rika Hasegawa</p>
      </div>
      <div style={{ display:'flex', gap:4, marginBottom:20, background:'var(--surface2)', padding:4, borderRadius:8, width:'fit-content' }}>
        {[1,2,3,4].map(w=>(
          <button key={w} onClick={()=>setWeek(w)} style={{
            padding:'7px 20px', borderRadius:6, fontSize:12, fontWeight:600,
            cursor:'pointer', fontFamily:'var(--font)', transition:'all .15s',
            background: week===w ? C.red : 'transparent',
            color:       week===w ? '#fff' : 'var(--text3)', border:'none',
          }}>Minggu {w}</button>
        ))}
      </div>
      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard label="Nilai Tertinggi"  value="91.8" accent="green" change="Wulandari" />
        <StatCard label="Nilai Terendah"   value="59.8" accent="red"   change="Ahmad F."  changeType="down" />
        <StatCard label="Rata-rata Kelas"  value="75.5" accent="blue"  />
        <StatCard label="Di bawah KKM"     value="2"    accent="rose"  change="Perlu intervensi" changeType="down" />
      </div>
      <Card>
        <CardHeader title={`Nilai Individual — Minggu ${week}`} icon="📋"
          action={<Button variant="secondary" size="sm">Export PDF</Button>} />
        <Table
          columns={[
            { key:'name',      label:'Nama Siswa',  primary:true },
            { key:'hadir',     label:'Hadir',       mono:true, align:'center' },
            { key:'grammar',   label:'文法',         mono:true, align:'center',
              render:v=><span style={{color:scoreColor(v),fontFamily:'var(--mono)',fontWeight:700}}>{v}</span> },
            { key:'listening', label:'聴解',         mono:true, align:'center',
              render:v=><span style={{color:scoreColor(v),fontFamily:'var(--mono)',fontWeight:700}}>{v}</span> },
            { key:'speaking',  label:'会話',         mono:true, align:'center',
              render:v=><span style={{color:scoreColor(v),fontFamily:'var(--mono)',fontWeight:700}}>{v}</span> },
            { key:'reading',   label:'読解',         mono:true, align:'center',
              render:v=><span style={{color:scoreColor(v),fontFamily:'var(--mono)',fontWeight:700}}>{v}</span> },
            { key:'avg',       label:'Rerata',      mono:true, align:'center',
              render:v=><span style={{color:scoreColor(v),fontFamily:'var(--mono)',fontWeight:800,fontSize:14}}>{v}</span> },
            { key:'status',    label:'Status',
              render:v=><Badge variant={STATUS_BADGE[v]}>{STATUS_LABEL[v]}</Badge> },
          ]}
          data={DUMMY}
        />
      </Card>
    </div>
  )
}

// ── STUDENTS ─────────────────────────────────────────────────────────────────
export function StudentsPage() {
  const { selectedBatch } = useBatch()
  if (!selectedBatch) return <div>Please select a batch</div>

  const DUMMY = [
    { id:1,name:'Wulandari S.',  batch:'Batch 7', grammar:90, listening:92, speaking:88, reading:94, avg:91.8, status:'excellent', disc:[] },
    { id:2,name:'Reza F.',       batch:'Batch 7', grammar:82, listening:78, speaking:80, reading:85, avg:82.6, status:'good',      disc:[] },
    { id:3,name:'Ahmad Fauzi',   batch:'Batch 7', grammar:62, listening:54, speaking:60, reading:58, avg:59.8, status:'remedial',  disc:['Alpha 2×','Tugas tidak terkumpul 3×'] },
    { id:4,name:'Siti Rahayu',   batch:'Batch 7', grammar:70, listening:72, speaking:58, reading:68, avg:68.6, status:'watch',     disc:['Speaking pasif'] },
    { id:5,name:'Budi Santoso',  batch:'Batch 7', grammar:65, listening:55, speaking:62, reading:63, avg:61.2, status:'remedial',  disc:['Listening di bawah KKM'] },
    { id:6,name:'Lestari Dewi',  batch:'Batch 7', grammar:80, listening:78, speaking:79, reading:81, avg:79.5, status:'good',      disc:[] },
  ]
  const STATUS_BADGE = { excellent:'green', good:'blue', watch:'gold', remedial:'red' }
  const STATUS_LABEL = { excellent:'Baik Sekali', good:'Baik', watch:'Perhatian', remedial:'Remedial' }
  const COLORS = ['#F5A623','#4A9EFF','#E53935','#FB7185','#A78BFA','#00C896']

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>👤 Profil & Database Siswa</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>{selectedBatch.name} — 20 siswa · Nilai & catatan disiplin</p>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
        {DUMMY.map((s,i) => (
          <Card key={s.id} style={{ marginBottom:0, cursor:'pointer' }}
            className="animate-fade-up">
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
              <div style={{ width:40, height:40, borderRadius:'50%', background:COLORS[i%COLORS.length],
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:15, fontWeight:700, color:'#fff', flexShrink:0 }}>
                {s.name.charAt(0)}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:600 }}>{s.name}</div>
                <div style={{ fontSize:11, color:'var(--text3)' }}>
                  {s.batch} · Rerata: <span style={{ fontFamily:'var(--mono)',color:scoreColor(s.avg) }}>{s.avg}</span>
                </div>
              </div>
              <Badge variant={STATUS_BADGE[s.status]}>{STATUS_LABEL[s.status]}</Badge>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:6, marginBottom:10 }}>
              {[['文法',s.grammar],['聴解',s.listening],['会話',s.speaking],['読解',s.reading]].map(([lbl,val])=>(
                <div key={lbl} style={{ background:'var(--surface2)', borderRadius:6, padding:'6px 4px', textAlign:'center' }}>
                  <div style={{ fontSize:9, color:'var(--text3)', marginBottom:2 }}>{lbl}</div>
                  <div style={{ fontSize:15, fontWeight:700, fontFamily:'var(--mono)', color:scoreColor(val) }}>{val}</div>
                </div>
              ))}
            </div>
            {s.disc.length > 0 && (
              <div style={{ borderTop:'1px solid var(--border)', paddingTop:8 }}>
                <div style={{ fontSize:10, color:C.red, fontWeight:700, marginBottom:4, textTransform:'uppercase', letterSpacing:'.08em' }}>⚠ Catatan Disiplin</div>
                {s.disc.map((d,j) => <div key={j} style={{ fontSize:11, color:'var(--text3)', lineHeight:1.6 }}>• {d}</div>)}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}

// ── ALUMNI ────────────────────────────────────────────────────────────────────
export function AlumniPage() {
  const ALUMNI = [
    { id:1,name:'Andika Pratama', batch:'Batch 5', score:88, status:'placed',  place:'Toyota City — Manufaktur',  color:C.green  },
    { id:2,name:'Fitriani Rahma', batch:'Batch 5', score:79, status:'jlpt',    place:'Persiapan JLPT N4',         color:C.blue   },
    { id:3,name:'Wahyu Setiawan', batch:'Batch 6', score:85, status:'placed',  place:'Osaka — Hospitality',       color:C.green  },
    { id:4,name:'Rina Kusuma',    batch:'Batch 6', score:72, status:'jlpt',    place:'Sudah lulus N5 · target N4',color:C.gold   },
    { id:5,name:'Deni Suryana',   batch:'Batch 4', score:91, status:'placed',  place:'Tokyo — IT Support',        color:C.green  },
    { id:6,name:'Yanti Puspita',  batch:'Batch 6', score:68, status:'prep',    place:'Kursus lanjutan N4',        color:C.purple },
    { id:7,name:'Hasan Al-Fikri', batch:'Batch 5', score:76, status:'placed',  place:'Nagoya — Konstruksi',       color:C.green  },
    { id:8,name:'Melati Sari',    batch:'Batch 7', score:82, status:'fresh',   place:'Baru lulus',                color:C.rose   },
  ]
  const SB = { placed:{label:'Di Jepang',v:'green'}, jlpt:{label:'Persiapan JLPT',v:'blue'}, prep:{label:'Kursus Lanjut',v:'purple'}, fresh:{label:'Baru Lulus',v:'gold'} }
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>🌏 Tracking Alumni</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>Total 87 alumni — 34 sudah placement kerja di Jepang</p>
      </div>
      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard label="Di Jepang"       value="34" accent="green"  icon="✈️" change="▲ 6 bulan ini" changeType="up" />
        <StatCard label="Lulus JLPT N5"   value="51" accent="blue"   icon="📜" />
        <StatCard label="Lulus JLPT N4"   value="18" accent="gold"   icon="🥇" />
        <StatCard label="Kursus Lanjut"   value="12" accent="purple" icon="📚" />
      </div>
      <Card>
        <CardHeader title="Daftar Alumni" icon="🌏"
          action={<Button variant="secondary" size="sm">Export</Button>} />
        {ALUMNI.map(a => (
          <div key={a.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0',
            borderBottom:'1px solid rgba(30,45,71,.5)' }}>
            <div style={{ width:34,height:34,borderRadius:'50%',background:a.color,
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:12,fontWeight:700,color:'#fff',flexShrink:0 }}>
              {a.name.charAt(0)}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:12, fontWeight:600 }}>{a.name}</div>
              <div style={{ fontSize:11, color:'var(--text3)' }}>
                {a.batch} · Nilai: <span style={{ fontFamily:'var(--mono)',color:scoreColor(a.score) }}>{a.score}</span> · {a.place}
              </div>
            </div>
            <Badge variant={SB[a.status].v}>{SB[a.status].label}</Badge>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ── EVENTS ────────────────────────────────────────────────────────────────────
export function EventsPage() {
  const EVENTS = [
    { id:1,emoji:'🎌',bg:C.redDim,    title:'Ujian Akhir Batch 6 — Wisuda',           desc:'Hari ke-22. 17/20 siswa lulus. Foto bersama, sertifikat.', tags:['Wisuda','Batch 6'],   date:'28 Mar 2026', media:'12 foto · 2 video' },
    { id:2,emoji:'🏯',bg:C.blueDim,   title:'Activity Learning — Budaya Kerja Jepang', desc:'Batch 7 Hari ke-11. Roleplay omotenashi & simulasi kantor.', tags:['Pembelajaran'],      date:'11 Apr 2026', media:'8 foto' },
    { id:3,emoji:'📝',bg:C.goldDim,   title:'Ujian Tengah Batch 7',                    desc:'Nilai rata-rata: 74.2. 2 siswa remedial.',                  tags:['Ujian','Mid-Test'],   date:'10 Apr 2026', media:'5 foto' },
    { id:4,emoji:'🌸',bg:C.greenDim,  title:'Teacher Training SokenAcademy',           desc:'Onboarding Sensei Rika. Skor evaluasi: 89/100.',            tags:['Teacher Training'],   date:'21 Mar 2026', media:'6 foto · Modul' },
    { id:5,emoji:'🎉',bg:C.purpleDim, title:'Opening Ceremony Batch 7',                desc:'20 siswa, distribusi kit, orientasi, Apel Pagi perdana.',   tags:['Opening','Batch 7'],  date:'25 Mar 2026', media:'15 foto · 1 video' },
    { id:6,emoji:'🏆',bg:C.goldDim,   title:'3 Alumni Berangkat ke Jepang',             desc:'Andika, Wahyu, Hasan ke Toyota City, Osaka, Nagoya.',      tags:['Alumni','Placement'], date:'05 Apr 2026', media:'20 foto · Video' },
  ]
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>📷 Event Documentation</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>Arsip kegiatan, foto, dan laporan event program</p>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {EVENTS.map(e => (
          <Card key={e.id} style={{ marginBottom:0 }}>
            <div style={{ display:'flex', gap:14, alignItems:'flex-start' }}>
              <div style={{ width:48,height:48,borderRadius:10,background:e.bg,
                display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0 }}>
                {e.emoji}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>{e.title}</div>
                <div style={{ fontSize:12, color:'var(--text3)', marginBottom:8, lineHeight:1.5 }}>
                  {e.desc} <span style={{ fontFamily:'var(--mono)', marginLeft:6 }}>📁 {e.media}</span>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                  {e.tags.map(t=><Badge key={t} variant="gray">{t}</Badge>)}
                  <span style={{ fontSize:10, color:'var(--text3)', fontFamily:'var(--mono)', marginLeft:4 }}>{e.date}</span>
                </div>
              </div>
              <Button variant="ghost" size="sm">Lihat</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ── KPI ───────────────────────────────────────────────────────────────────────
export function KPIPage() {
  const KPI_ROLES = [
    { role:'🎌 Sensei', name:'Rika H.', score:87, color:C.green,
      bars:[['Kehadiran',100,C.green],['Jurnal Harian',93,C.green],['Lap. Mingguan',80,C.gold],['Can-Do Rate',78,C.blue],['RPP Sesuai',86,C.green]] },
    { role:'👥 Asst. Teacher', name:'Budi S.', score:82, color:C.purple,
      bars:[['Kehadiran',100,C.green],['Absensi Tepat',93,C.green],['Audio Siap',85,C.blue],['Pantau Tugas',70,C.gold],['Disiplin Asrama',88,C.green]] },
    { role:'📚 SokenAcademy', name:'QA Team', score:74, color:C.gold,
      bars:[['RPP Distribusi',100,C.green],['Review Jurnal',86,C.green],['Respon Laporan',75,C.blue],['Audit QA',40,C.red],['Teacher Training',100,C.green]] },
    { role:'🏫 LPK Sakura', name:'Manajemen', score:79, color:C.redSoft,
      bars:[['Konversi Lead',70,C.gold],['Pengisian Kuota',90,C.green],['Disiplin Asrama',85,C.blue],['Kelengkapan Kit',100,C.green],['Alumni Tracking',55,C.gold]] },
    { role:'📣 Soken BBM', name:'Marketing', score:83, color:C.blue,
      bars:[['Lead Generated',94,C.green],['Respon <24jam',88,C.green],['Konten Tepat',75,C.blue],['Konversi Lead',70,C.gold],['Alumni Follow-up',60,C.gold]] },
    { role:'🏆 Program', name:'Batch 7', score:81, color:C.red,
      bars:[['Kelulusan',87,C.green],['Nilai Rata-rata',76,C.blue],['Kepuasan',82,C.green],['Placement',69,C.gold],['QA Compliance',74,C.blue]] },
  ]
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>🎯 KPI Monitoring per Role</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>Periode: Batch 7 · Minggu ke-2 · Update: 13 Apr 2026</p>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:14, marginBottom:24 }}>
        {KPI_ROLES.map((k,i) => (
          <Card key={i} style={{ marginBottom:0 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 9px', borderRadius:99,
                background:`${k.color}22`, color:k.color }}>{k.role}</span>
              <span style={{ fontSize:10, color:'var(--text3)', fontFamily:'var(--mono)' }}>{k.name}</span>
            </div>
            <div style={{ fontSize:28, fontWeight:800, fontFamily:'var(--mono)', color:k.color, marginBottom:2 }}>
              {k.score}<span style={{ fontSize:14, color:'var(--text3)' }}>/100</span>
            </div>
            <div style={{ fontSize:11, color:'var(--text3)', marginBottom:14 }}>Skor KPI Keseluruhan</div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {k.bars.map(([lbl,val,col]) => (
                <div key={lbl} style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:90, fontSize:11, color:'var(--text2)', flexShrink:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{lbl}</div>
                  <div style={{ flex:1, height:4, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${val}%`, background:col, borderRadius:99, transition:'width 1s' }} />
                  </div>
                  <div style={{ width:32, textAlign:'right', fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', flexShrink:0 }}>{val}%</div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader title="Ringkasan Indikator & Target" icon="📋" />
        <Table
          columns={[
            { key:'kpi',     label:'KPI',          primary:true },
            { key:'pic',     label:'PIC'           },
            { key:'target',  label:'Target',       mono:true, align:'center' },
            { key:'actual',  label:'Aktual',       mono:true, align:'center',
              render:(v,row)=><span style={{color:scoreColor(parseFloat(v)),fontFamily:'var(--mono)',fontWeight:700}}>{v}</span> },
            { key:'status',  label:'Status',
              render:v=><Badge variant={v==='ok'?'green':v==='warn'?'gold':'red'}>
                {v==='ok'?'✓ Tercapai':v==='warn'?'⚠ Hampir':'✗ Perlu Perbaikan'}
              </Badge> },
          ]}
          data={[
            { id:1,kpi:'Tingkat kelulusan ≥ 85%',    pic:'Semua',      target:'85%', actual:'87%', status:'ok'   },
            { id:2,kpi:'Nilai rata-rata ≥ 70',        pic:'Sensei',     target:'70',  actual:'76.4',status:'ok'   },
            { id:3,kpi:'Kehadiran ≥ 90%',             pic:'AT + LPK',   target:'90%', actual:'91%', status:'ok'   },
            { id:4,kpi:'Jurnal harian 100%',           pic:'Sensei',     target:'100%',actual:'93%', status:'warn' },
            { id:5,kpi:'Laporan mingguan tepat waktu', pic:'Sensei',     target:'100%',actual:'80%', status:'bad'  },
            { id:6,kpi:'Audit QA ≥ 1× per batch',     pic:'SokenAcademy',target:'100%',actual:'40%',status:'bad' },
            { id:7,kpi:'Alumni placement ≥ 70%',       pic:'LPK + BBM', target:'70%', actual:'69%', status:'warn' },
            { id:8,kpi:'Lead conversion ≥ 30%',        pic:'Soken BBM', target:'30%', actual:'35%', status:'ok'   },
          ]}
        />
      </Card>
    </div>
  )
}
