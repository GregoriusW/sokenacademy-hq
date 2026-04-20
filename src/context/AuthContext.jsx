import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// ── Role definitions ─────────────────────────────────────────────────────────
export const ROLES = {
  ADMIN_HO:  'admin_ho',   // Head Office — full access
  SENSEI:    'sensei',     // Teacher — learning + reports
  AT:        'at',         // Assistant Teacher — attendance + daily
  BBM:       'bbm',        // Marketing — recruitment only
  SOKEN_QA:  'soken_qa',   // SokenAcademy QA — curriculum + audit
}

export const ROLE_LABELS = {
  admin_ho:  'Admin HO',
  sensei:    'Sensei',
  at:        'Asst. Teacher',
  bbm:       'Soken BBM',
  soken_qa:  'SokenAcademy QA',
}

// Which modules each role can access
export const ROLE_PERMISSIONS = {
  admin_ho:  ['overview','recruitment','learning','weekly','students','alumni','events','kpi','profile'],
  soken_qa:  ['overview','learning','weekly','students','kpi','profile'],
  sensei:    ['learning','weekly','students','profile'],
  at:        ['learning','students','profile'],
  bbm:       ['recruitment','profile'],
}

// ── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [profile, setProfile] = useState(null)   // profiles table row
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) fetchProfile(session.user.id)
        else { setProfile(null); setLoading(false) }
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (!error) setProfile(data)
    setLoading(false)
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  function can(module) {
    if (!profile?.role) return false
    return ROLE_PERMISSIONS[profile.role]?.includes(module) ?? false
  }

  function isAdmin() {
    return profile?.role === ROLES.ADMIN_HO
  }

  const value = { user, profile, loading, signIn, signOut, can, isAdmin, ROLES, ROLE_LABELS }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
