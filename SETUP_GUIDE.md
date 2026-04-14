# SokenAcademy HQ Dashboard
## Setup & Deployment Guide — React + Vite + Supabase + Vercel

---

## Struktur Proyek

```
soken-webapp/
├── src/
│   ├── components/
│   │   ├── Layout.jsx        ← Sidebar + Topbar + routing
│   │   └── UI.jsx            ← Semua komponen reusable (Card, Badge, Table, dll)
│   ├── context/
│   │   └── AuthContext.jsx   ← Auth + role management
│   ├── hooks/
│   │   └── useData.js        ← Semua data fetching dari Supabase
│   ├── pages/
│   │   ├── LoginPage.jsx     ← Halaman login
│   │   ├── RecruitmentPage.jsx ← Modul rekrutmen (FULL)
│   │   └── OtherPages.jsx    ← 7 modul lainnya (starter)
│   ├── lib/
│   │   └── supabase.js       ← Supabase client
│   ├── main.jsx              ← Entry point + Router
│   └── index.css             ← Base styles
├── supabase-schema.sql       ← Database schema lengkap
├── .env.example              ← Template environment variables
├── package.json
├── vite.config.js
└── index.html
```

---

## LANGKAH 1 — Setup Supabase (5–10 menit)

### 1.1 Buat project Supabase
1. Buka https://supabase.com → "New Project"
2. Isi nama project: `sokenacademy-hq`
3. Set database password (simpan baik-baik) 
4. Pilih region terdekat (Singapore)
5. Klik "Create new project" — tunggu ~2 menit

### 1.2 Jalankan Schema Database
1. Di Supabase Dashboard → **SQL Editor** → "New Query"
2. Copy-paste seluruh isi file `supabase-schema.sql`
3. Klik **Run** (tombol hijau)
4. Pastikan tidak ada error merah

### 1.3 Buat Storage Buckets
1. Dashboard → **Storage** → "New bucket"
2. Buat bucket: `event-media` ✓ Public
3. Buat bucket: `avatars` ✓ Public

### 1.4 Buat User Akun (per Role)
Di Dashboard → **Authentication** → **Users** → "Invite user"
Atau gunakan CLI (lihat komentar di bagian bawah schema.sql):

| Email               | Password     | Role       | Nama           |
|---------------------|--------------|------------|----------------|
| admin@soken.id      | Admin1234!   | admin_ho   | Admin HO       |
| sensei@soken.id     | Sensei1234!  | sensei     | Rika Hasegawa  |
| at@soken.id         | AT1234!      | at         | Budi Santoso   |
| bbm@soken.id        | BBM1234!     | bbm        | Tim Marketing  |
| qa@soken.id         | QA1234!      | soken_qa   | QA SokenAcademy|

**Penting:** Saat membuat user, isi **User Metadata**:
```json
{ "full_name": "Admin HO", "role": "admin_ho" }
```

### 1.5 Ambil API Keys
Dashboard → **Settings** → **API**:
- Copy `Project URL` → ini untuk `VITE_SUPABASE_URL`
- Copy `anon public` key → ini untuk `VITE_SUPABASE_ANON_KEY`

---

## LANGKAH 2 — Setup Lokal (3–5 menit)

### 2.1 Install dependencies
```bash
# Pastikan Node.js 18+ sudah terinstall
node --version   # harus ≥ 18

# Masuk ke folder proyek
cd soken-webapp

# Install packages
npm install
```

### 2.2 Buat file .env
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://abcdefghij.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2.3 Jalankan development server
```bash
npm run dev
```

Buka browser: http://localhost:3000

Login dengan akun yang sudah dibuat di Step 1.4.

---

## LANGKAH 3 — Deploy ke Vercel (5 menit)

### 3.1 Push ke GitHub
```bash
# Inisialisasi git (jika belum)
git init
git add .
git commit -m "Initial commit — SokenAcademy HQ Dashboard"

# Buat repo baru di github.com, lalu:
git remote add origin https://github.com/username/sokenacademy-hq.git
git push -u origin main
```

### 3.2 Deploy di Vercel
1. Buka https://vercel.com → "New Project"
2. Import dari GitHub → pilih repo `sokenacademy-hq`
3. Framework: **Vite** (auto-detected)
4. **Environment Variables** — tambahkan:
   - `VITE_SUPABASE_URL` = URL Supabase kamu
   - `VITE_SUPABASE_ANON_KEY` = key Supabase kamu
5. Klik **Deploy**

✅ Selesai! URL live akan diberikan oleh Vercel (contoh: `https://sokenacademy-hq.vercel.app`)

### 3.3 Update Supabase Auth redirect
Di Supabase Dashboard → **Authentication** → **URL Configuration**:
- Site URL: `https://sokenacademy-hq.vercel.app`
- Redirect URLs: `https://sokenacademy-hq.vercel.app/**`

---

## LANGKAH 4 — Akses per Role

| Role       | Modul yang bisa diakses                          |
|------------|--------------------------------------------------|
| admin_ho   | Semua modul                                      |
| soken_qa   | Overview, Pembelajaran, Lap. Mingguan, Siswa, KPI|
| sensei     | Pembelajaran, Lap. Mingguan, Profil Siswa        |
| at         | Pembelajaran, Profil Siswa                       |
| bbm        | Rekrutmen saja                                   |

---

## LANGKAH 5 — Pengembangan Selanjutnya

### Modul yang sudah FULL (production-ready):
- ✅ Auth & Role-based Access Control
- ✅ Layout & Navigation (responsive)
- ✅ Rekrutmen (CRUD leads, pipeline kanban, filter/search)

### Modul starter (perlu dikembangkan lebih lanjut):
- 🔧 Pembelajaran → tambahkan form input absensi real-time
- 🔧 Laporan Mingguan → sambungkan ke tabel `weekly_reports`
- 🔧 Profil Siswa → tambahkan halaman detail per siswa
- 🔧 Alumni → tambahkan form update status
- 🔧 Event Documentation → integrasi upload foto ke Supabase Storage
- 🔧 KPI → sambungkan ke fungsi `get_kpi_summary()` di database

### Tips pengembangan:
```bash
# Semua query ke Supabase ada di:
src/hooks/useData.js

# Tambahkan halaman baru:
1. Buat file di src/pages/NamaPage.jsx
2. Import di src/main.jsx
3. Tambahkan route <Route> baru
4. Tambahkan item di NAV array di Layout.jsx
```

---

## Troubleshooting

### ❌ "Missing Supabase env vars"
→ Pastikan file `.env` ada dan berisi VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY

### ❌ Login berhasil tapi profile tidak terbaca
→ Pastikan trigger `on_auth_user_created` berhasil dibuat di SQL Editor
→ Cek tabel `profiles` apakah ada row untuk user tersebut

### ❌ "RLS policy violation"
→ User mungkin belum punya role yang benar di tabel `profiles`
→ Update manual: `UPDATE profiles SET role = 'admin_ho' WHERE id = 'user-id'`

### ❌ Data tidak muncul setelah diisi
→ Cek browser console untuk error
→ Pastikan RLS policy sudah sesuai (lihat schema.sql bagian RLS)

---

## Stack Teknologi

| Layer       | Teknologi          | Keterangan                         |
|-------------|--------------------|------------------------------------|
| Frontend    | React 18 + Vite    | SPA, fast HMR                      |
| Routing     | React Router v6    | Client-side routing                |
| Database    | Supabase (Postgres)| Real-time, RLS, Auth built-in      |
| Auth        | Supabase Auth      | JWT, session management            |
| Storage     | Supabase Storage   | Upload foto/video event            |
| Hosting     | Vercel             | Free tier, auto-deploy dari GitHub |
| Charts      | Chart.js           | Bar, Line, Doughnut, Radar         |

---

*SokenAcademy HQ Dashboard — v1.0.0*
*Disusun oleh SokenAcademy Team*
