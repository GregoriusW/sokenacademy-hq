import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Card, CardHeader, Input, Button, Alert, C } from '../components/UI'

export default function ProfilePage() {
  const { user, profile, signOut } = useAuth()
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    avatar_url: profile?.avatar_url || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: '',
  })
  const [loading, setLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [error, setError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [success, setSuccess] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  async function handleProfileUpdate(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name,
          phone: form.phone,
          avatar_url: form.avatar_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
      if (error) throw error
      setSuccess('Profile updated successfully!')
      // Optionally refetch profile here if needed
    } catch (err) {
      setError(err.message || 'Failed to update profile.')
    } finally {
      setLoading(false)
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError('New passwords do not match.')
      return
    }
    if (passwordForm.new.length < 6) {
      setPasswordError('Password must be at least 6 characters.')
      return
    }
    setPasswordLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordForm.new })
      if (error) throw error
      setPasswordSuccess('Password changed successfully!')
      setPasswordForm({ current: '', new: '', confirm: '' })
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password.')
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>👤 Profile Settings</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>Update your personal information and change password</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* Profile Update */}
        <Card>
          <CardHeader title="Personal Information" icon="👤" />
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}
          <form onSubmit={handleProfileUpdate}>
            <Input
              label="Full Name"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              placeholder="Your full name"
              required
            />
            <Input
              label="Phone"
              type="tel"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="+62 8xx-xxxx-xxxx"
            />
            <Input
              label="Avatar URL"
              value={form.avatar_url}
              onChange={e => setForm(f => ({ ...f, avatar_url: e.target.value }))}
              placeholder="https://example.com/avatar.jpg"
            />
            <Button type="submit" loading={loading} style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
              Update Profile
            </Button>
          </form>
        </Card>

        {/* Password Change */}
        <Card>
          <CardHeader title="Change Password" icon="🔒" />
          {passwordError && <Alert type="error">{passwordError}</Alert>}
          {passwordSuccess && <Alert type="success">{passwordSuccess}</Alert>}
          <form onSubmit={handlePasswordChange}>
            <Input
              label="New Password"
              type="password"
              value={passwordForm.new}
              onChange={e => setPasswordForm(f => ({ ...f, new: e.target.value }))}
              placeholder="Enter new password"
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={passwordForm.confirm}
              onChange={e => setPasswordForm(f => ({ ...f, confirm: e.target.value }))}
              placeholder="Confirm new password"
              required
            />
            <Button type="submit" loading={passwordLoading} style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
              Change Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}