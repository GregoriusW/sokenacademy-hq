import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

// ── Generic fetch hook ───────────────────────────────────────────────────────
export function useQuery(queryFn, deps = []) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const run = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await queryFn()
      setData(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { run() }, [run])
  return { data, loading, error, refetch: run }
}

// ── Dashboard overview stats ─────────────────────────────────────────────────
export function useOverviewStats(batchId) {
  return useQuery(async () => {
    if (!batchId) return { leads: 0, students: 0, alumni: 0, alerts: 0 }
    const [leads, students, alumni, alerts] = await Promise.all([
      supabase.from('leads').select('id', { count: 'exact', head: true }).eq('batch_id', batchId),
      supabase.from('students').select('id', { count: 'exact', head: true }).eq('batch_id', batchId).eq('status', 'active'),
      supabase.from('alumni').select('id', { count: 'exact', head: true }).eq('placement_status', 'placed'),
      supabase.from('students').select('id', { count: 'exact', head: true }).eq('batch_id', batchId).lt('avg_score', 60),
    ])
    return {
      leads:   leads.count ?? 0,
      students: students.count ?? 0,
      alumni:   alumni.count ?? 0,
      alerts:   alerts.count ?? 0,
    }
  }, [batchId])
}

// ── Recruitment leads ────────────────────────────────────────────────────────
export function useLeads(filters = {}) {
  return useQuery(async () => {
    let q = supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
    if (filters.status) q = q.eq('status', filters.status)
    if (filters.search) q = q.ilike('name', `%${filters.search}%`)
    const { data, error } = await q
    if (error) throw error
    return data
  }, [filters.status, filters.search])
}

export async function createLead(payload) {
  const { data, error } = await supabase.from('leads').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateLeadStatus(id, status) {
  const { error } = await supabase.from('leads').update({ status }).eq('id', id)
  if (error) throw error
}

// ── Students ─────────────────────────────────────────────────────────────────
export function useStudents(batchId) {
  return useQuery(async () => {
    let q = supabase
      .from('students')
      .select(`*, scores(*), discipline_logs(*)`)
      .order('name')
    if (batchId) q = q.eq('batch_id', batchId)
    const { data, error } = await q
    if (error) throw error
    return data
  }, [batchId])
}

export async function upsertScore(payload) {
  const { error } = await supabase.from('scores').upsert(payload, { onConflict: 'student_id,week,skill' })
  if (error) throw error
}

export async function addDisciplineLog(payload) {
  const { error } = await supabase.from('discipline_logs').insert(payload)
  if (error) throw error
}

// ── Daily attendance ─────────────────────────────────────────────────────────
export function useAttendance(batchId, date) {
  return useQuery(async () => {
    const { data, error } = await supabase
      .from('attendance')
      .select('*, students(name, avatar_url)')
      .eq('batch_id', batchId)
      .eq('date', date)
    if (error) throw error
    return data
  }, [batchId, date])
}

export async function submitAttendance(records) {
  const { error } = await supabase
    .from('attendance')
    .upsert(records, { onConflict: 'student_id,date' })
  if (error) throw error
}

// ── Daily journal (Sensei) ───────────────────────────────────────────────────
export function useJournals(batchId) {
  return useQuery(async () => {
    const { data, error } = await supabase
      .from('journals')
      .select('*, profiles(full_name)')
      .eq('batch_id', batchId)
      .order('created_at', { ascending: false })
      .limit(30)
    if (error) throw error
    return data
  }, [batchId])
}

export async function submitJournal(payload) {
  const { data, error } = await supabase.from('journals').insert(payload).select().single()
  if (error) throw error
  return data
}

// ── Weekly reports ───────────────────────────────────────────────────────────
export function useWeeklyReports(batchId) {
  return useQuery(async () => {
    const { data, error } = await supabase
      .from('weekly_reports')
      .select('*, profiles(full_name)')
      .eq('batch_id', batchId)
      .order('week_number')
    if (error) throw error
    return data
  }, [batchId])
}

export async function submitWeeklyReport(payload) {
  const { data, error } = await supabase
    .from('weekly_reports')
    .upsert(payload, { onConflict: 'batch_id,week_number' })
    .select().single()
  if (error) throw error
  return data
}

// ── Alumni ───────────────────────────────────────────────────────────────────
export function useAlumni(filters = {}) {
  return useQuery(async () => {
    let q = supabase
      .from('alumni')
      .select('*, students(name, batch_id, avg_score)')
      .order('updated_at', { ascending: false })
    if (filters.status) q = q.eq('placement_status', filters.status)
    if (filters.search) q = q.ilike('students.name', `%${filters.search}%`)
    const { data, error } = await q
    if (error) throw error
    return data
  }, [filters.status, filters.search])
}

export async function updateAlumniStatus(id, payload) {
  const { error } = await supabase.from('alumni').update(payload).eq('id', id)
  if (error) throw error
}

// ── Events ───────────────────────────────────────────────────────────────────
export function useEvents(filters = {}) {
  return useQuery(async () => {
    let q = supabase
      .from('events')
      .select('*, event_media(url, type)')
      .order('event_date', { ascending: false })
    if (filters.type) q = q.eq('type', filters.type)
    const { data, error } = await q
    if (error) throw error
    return data
  }, [filters.type])
}

export async function createEvent(payload, mediaFiles) {
  const { data: event, error } = await supabase.from('events').insert(payload).select().single()
  if (error) throw error
  // Upload media files if provided
  if (mediaFiles?.length) {
    for (const file of mediaFiles) {
      const path  = `events/${event.id}/${Date.now()}_${file.name}`
      const { error: upErr } = await supabase.storage.from('event-media').upload(path, file)
      if (!upErr) {
        const { data: { publicUrl } } = supabase.storage.from('event-media').getPublicUrl(path)
        await supabase.from('event_media').insert({ event_id: event.id, url: publicUrl, type: file.type.startsWith('video') ? 'video' : 'photo' })
      }
    }
  }
  return event
}

// ── KPI aggregates ───────────────────────────────────────────────────────────
export function useKPIData(batchId) {
  return useQuery(async () => {
    const { data, error } = await supabase.rpc('get_kpi_summary', { p_batch_id: batchId })
    if (error) throw error
    return data
  }, [batchId])
}

// ── Batches ──────────────────────────────────────────────────────────────────
export function useBatches() {
  return useQuery(async () => {
    const { data, error } = await supabase
      .from('batches')
      .select('*')
      .order('start_date', { ascending: false })
    if (error) throw error
    return data
  })
}

// Utility — gets current active batch id (used in stats)
function getCurrentBatchId() {
  // In real app this comes from app state; placeholder for demo
  return undefined
}
