-- ═══════════════════════════════════════════════════════════════════════════
-- SokenAcademy HQ — Supabase Database Schema
-- Jalankan seluruh file ini di: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. PROFILES (extends auth.users) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('admin_ho','sensei','at','bbm','soken_qa')),
  avatar_url  TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'sensei')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── 2. BATCHES ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.batches (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,           -- e.g. "Batch 7"
  start_date   DATE NOT NULL,
  end_date     DATE,
  status       TEXT DEFAULT 'active' CHECK (status IN ('upcoming','active','completed')),
  quota        INT  DEFAULT 20,
  sensei_id    UUID REFERENCES public.profiles(id),
  at_id        UUID REFERENCES public.profiles(id),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── 3. LEADS (Recruitment pipeline) ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.leads (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  phone       TEXT,
  email       TEXT,
  city        TEXT,
  source      TEXT,                     -- instagram, tiktok, google_ads, referral, wa, other
  status      TEXT DEFAULT 'inquiry'
              CHECK (status IN ('inquiry','followup','interview','selected','registered','rejected')),
  batch_id    UUID REFERENCES public.batches(id),
  notes       TEXT,
  assigned_to UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS leads_status_idx ON public.leads(status);
CREATE INDEX IF NOT EXISTS leads_batch_idx  ON public.leads(batch_id);

-- ── 4. STUDENTS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.students (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  nik         TEXT UNIQUE,
  phone       TEXT,
  city        TEXT,
  birthdate   DATE,
  batch_id    UUID REFERENCES public.batches(id),
  avatar_url  TEXT,
  status      TEXT DEFAULT 'active' CHECK (status IN ('active','graduated','dropped','remedial')),
  avg_score   NUMERIC(5,2) DEFAULT 0,
  notes       TEXT,
  lead_id     UUID REFERENCES public.leads(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS students_batch_idx  ON public.students(batch_id);
CREATE INDEX IF NOT EXISTS students_status_idx ON public.students(status);

-- ── 5. SCORES ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.scores (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  batch_id    UUID NOT NULL REFERENCES public.batches(id),
  week        INT  NOT NULL,            -- 1, 2, 3, or 4
  skill       TEXT NOT NULL CHECK (skill IN ('grammar','listening','speaking','reading','homework')),
  score       NUMERIC(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
  notes       TEXT,
  entered_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, week, skill)
);

-- Auto-update student avg_score when scores change
CREATE OR REPLACE FUNCTION public.update_student_avg()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.students
  SET avg_score = (
    SELECT ROUND(AVG(score)::NUMERIC, 2)
    FROM public.scores
    WHERE student_id = NEW.student_id
  ),
  updated_at = NOW()
  WHERE id = NEW.student_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_score_change ON public.scores;
CREATE TRIGGER on_score_change
  AFTER INSERT OR UPDATE ON public.scores
  FOR EACH ROW EXECUTE FUNCTION public.update_student_avg();

-- ── 6. ATTENDANCE ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.attendance (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  batch_id    UUID NOT NULL REFERENCES public.batches(id),
  date        DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('hadir','izin','sakit','alpha')),
  notes       TEXT,
  recorded_by UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, date)
);

CREATE INDEX IF NOT EXISTS attendance_date_idx  ON public.attendance(date);
CREATE INDEX IF NOT EXISTS attendance_batch_idx ON public.attendance(batch_id);

-- ── 7. DISCIPLINE LOGS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.discipline_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('attendance','task','behavior','other')),
  description TEXT NOT NULL,
  severity    TEXT DEFAULT 'low' CHECK (severity IN ('low','medium','high')),
  recorded_by UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS disc_student_idx ON public.discipline_logs(student_id);

-- ── 8. JOURNALS (Daily Sensei Journal) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.journals (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id     UUID NOT NULL REFERENCES public.batches(id),
  day_number   INT  NOT NULL,           -- 1–22
  lesson       TEXT,                    -- e.g. "第12課"
  date         DATE NOT NULL,
  -- Session notes
  grammar_note TEXT,
  reading_note TEXT,
  listening_note TEXT,
  speaking_note TEXT,
  activity_note TEXT,
  -- Can-Do assessment: achieved | partial | not_yet
  cando_status TEXT DEFAULT 'achieved' CHECK (cando_status IN ('achieved','partial','not_yet')),
  -- Class rating 1-5
  class_rating  INT  CHECK (class_rating BETWEEN 1 AND 5),
  obstacles     TEXT,
  next_plan     TEXT,
  submitted_by  UUID REFERENCES public.profiles(id),
  submitted_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (batch_id, date)
);

-- ── 9. WEEKLY REPORTS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.weekly_reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id      UUID NOT NULL REFERENCES public.batches(id),
  week_number   INT  NOT NULL,          -- 1–4
  period_start  DATE,
  period_end    DATE,
  general_eval  TEXT,
  obstacles     TEXT,
  next_week_plan TEXT,
  qa_recommendation TEXT,
  -- Aggregated stats (denormalized for speed)
  class_avg     NUMERIC(5,2),
  highest_score NUMERIC(5,2),
  lowest_score  NUMERIC(5,2),
  below_kkm_count INT DEFAULT 0,
  submitted_by  UUID REFERENCES public.profiles(id),
  submitted_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (batch_id, week_number)
);

-- ── 10. ALUMNI ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.alumni (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id       UUID UNIQUE NOT NULL REFERENCES public.students(id),
  graduation_date  DATE,
  final_score      NUMERIC(5,2),
  placement_status TEXT DEFAULT 'fresh'
                   CHECK (placement_status IN ('fresh','prep_jlpt','jlpt_passed','placed','advanced_course','inactive')),
  placement_city   TEXT,                -- e.g. "Osaka"
  placement_company TEXT,
  placement_sector  TEXT,               -- manufaktur, hospitality, konstruksi, etc.
  jlpt_level       TEXT,               -- N5, N4, N3...
  jlpt_passed_date DATE,
  follow_up_notes  TEXT,
  last_contact     DATE,
  updated_by       UUID REFERENCES public.profiles(id),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS alumni_status_idx ON public.alumni(placement_status);

-- ── 11. EVENTS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT,
  type        TEXT DEFAULT 'learning'
              CHECK (type IN ('learning','exam','graduation','culture','alumni','training','other')),
  event_date  DATE NOT NULL,
  batch_id    UUID REFERENCES public.batches(id),
  tags        TEXT[],
  created_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_media (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id  UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  url       TEXT NOT NULL,
  type      TEXT DEFAULT 'photo' CHECK (type IN ('photo','video','document')),
  caption   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── 12. STORAGE BUCKETS ───────────────────────────────────────────────────────
-- Run these in Supabase Dashboard → Storage → New bucket
-- OR uncomment if using service role:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('event-media', 'event-media', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- ── 13. ROW LEVEL SECURITY ────────────────────────────────────────────────────
ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discipline_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journals        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reports  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_media     ENABLE ROW LEVEL SECURITY;

-- Helper: get current user role
CREATE OR REPLACE FUNCTION public.current_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── RLS: Profiles ─────────────────────────────────────────────────────────────
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Admin can view all profiles" ON public.profiles
  FOR SELECT USING (public.current_role() = 'admin_ho');

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

-- ── RLS: Batches ──────────────────────────────────────────────────────────────
CREATE POLICY "All authenticated can read batches" ON public.batches
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admin and QA can manage batches" ON public.batches
  FOR ALL USING (public.current_role() IN ('admin_ho','soken_qa'));

-- ── RLS: Leads ────────────────────────────────────────────────────────────────
CREATE POLICY "BBM and Admin can manage leads" ON public.leads
  FOR ALL USING (public.current_role() IN ('admin_ho','bbm'));

CREATE POLICY "Sensei and AT can read leads" ON public.leads
  FOR SELECT USING (public.current_role() IN ('sensei','at','soken_qa'));

-- ── RLS: Students ─────────────────────────────────────────────────────────────
CREATE POLICY "Most roles can read students" ON public.students
  FOR SELECT USING (public.current_role() IN ('admin_ho','sensei','at','soken_qa'));

CREATE POLICY "Sensei and Admin can manage students" ON public.students
  FOR ALL USING (public.current_role() IN ('admin_ho','sensei'));

-- ── RLS: Scores ───────────────────────────────────────────────────────────────
CREATE POLICY "Can read scores" ON public.scores
  FOR SELECT USING (public.current_role() IN ('admin_ho','sensei','at','soken_qa'));

CREATE POLICY "Sensei can manage scores" ON public.scores
  FOR ALL USING (public.current_role() IN ('admin_ho','sensei','soken_qa'));

-- ── RLS: Attendance ───────────────────────────────────────────────────────────
CREATE POLICY "Can read attendance" ON public.attendance
  FOR SELECT USING (public.current_role() IN ('admin_ho','sensei','at','soken_qa'));

CREATE POLICY "AT and Sensei can manage attendance" ON public.attendance
  FOR ALL USING (public.current_role() IN ('admin_ho','sensei','at'));

-- ── RLS: Discipline ───────────────────────────────────────────────────────────
CREATE POLICY "Sensei and Admin can manage discipline" ON public.discipline_logs
  FOR ALL USING (public.current_role() IN ('admin_ho','sensei','at'));

CREATE POLICY "QA can read discipline" ON public.discipline_logs
  FOR SELECT USING (public.current_role() = 'soken_qa');

-- ── RLS: Journals ─────────────────────────────────────────────────────────────
CREATE POLICY "Sensei can manage own journals" ON public.journals
  FOR ALL USING (
    submitted_by = auth.uid()
    OR public.current_role() IN ('admin_ho','soken_qa')
  );

-- ── RLS: Weekly Reports ───────────────────────────────────────────────────────
CREATE POLICY "Sensei can manage own reports" ON public.weekly_reports
  FOR ALL USING (
    submitted_by = auth.uid()
    OR public.current_role() IN ('admin_ho','soken_qa')
  );

-- ── RLS: Alumni ───────────────────────────────────────────────────────────────
CREATE POLICY "Admin and LPK can manage alumni" ON public.alumni
  FOR ALL USING (public.current_role() IN ('admin_ho','soken_qa'));

CREATE POLICY "Others can read alumni" ON public.alumni
  FOR SELECT USING (public.current_role() IN ('sensei','at','bbm'));

-- ── RLS: Events ───────────────────────────────────────────────────────────────
CREATE POLICY "All can read events" ON public.events
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admin and Sensei can manage events" ON public.events
  FOR ALL USING (public.current_role() IN ('admin_ho','sensei','soken_qa'));

CREATE POLICY "All can read event media" ON public.event_media
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- ── 14. KPI SUMMARY FUNCTION ──────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_kpi_summary(p_batch_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'attendance_rate',
      ROUND((COUNT(CASE WHEN a.status='hadir' THEN 1 END) * 100.0 /
             NULLIF(COUNT(a.id), 0))::NUMERIC, 1),
    'journal_submission_rate',
      ROUND((COUNT(j.id) * 100.0 /
             NULLIF((SELECT day_number FROM batches WHERE id = p_batch_id), 0))::NUMERIC, 1),
    'avg_score',
      ROUND(AVG(s.avg_score)::NUMERIC, 2),
    'below_kkm_count',
      COUNT(CASE WHEN s.avg_score < 60 THEN 1 END),
    'total_students',
      COUNT(DISTINCT s.id)
  )
  INTO result
  FROM public.students s
  LEFT JOIN public.attendance a ON a.student_id = s.id
  LEFT JOIN public.journals   j ON j.batch_id = p_batch_id
  WHERE s.batch_id = p_batch_id AND s.status = 'active';

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── 15. SEED DATA (Demo users — change passwords in production!) ──────────────
-- These are created via Supabase Auth dashboard or via CLI:
-- supabase auth admin create-user --email admin@soken.id --password Admin1234! --user-metadata '{"full_name":"Admin HO","role":"admin_ho"}'
-- supabase auth admin create-user --email sensei@soken.id --password Sensei1234! --user-metadata '{"full_name":"Rika Hasegawa","role":"sensei"}'
-- supabase auth admin create-user --email at@soken.id --password AT1234! --user-metadata '{"full_name":"Budi Santoso","role":"at"}'
-- supabase auth admin create-user --email bbm@soken.id --password BBM1234! --user-metadata '{"full_name":"Tim Marketing","role":"bbm"}'
-- supabase auth admin create-user --email qa@soken.id --password QA1234! --user-metadata '{"full_name":"QA SokenAcademy","role":"soken_qa"}'

-- Seed a batch
INSERT INTO public.batches (name, start_date, end_date, status, quota)
VALUES ('Batch 7', '2026-03-25', '2026-04-15', 'active', 20)
ON CONFLICT DO NOTHING;

-- ── END OF SCHEMA ─────────────────────────────────────────────────────────────
