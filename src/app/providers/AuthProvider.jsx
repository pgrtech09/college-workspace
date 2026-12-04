import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabaseClient.js'

const AuthContext = createContext(null)

const SITE = () => window.location.origin + import.meta.env.BASE_URL

export function isProfileComplete(profile) {
  return Boolean(profile && profile.full_name && profile.full_name.trim() && profile.phone && profile.phone.trim())
}

// 2006-03-05  ->  05032006  (the student's password)
export function dobToPassword(iso) {
  const parts = String(iso || '').split('-')
  if (parts.length !== 3) return ''
  return parts[2] + parts[1] + parts[0]
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [membership, setMembership] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [membershipLoading, setMembershipLoading] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const user = session ? session.user : null
  const userId = user ? user.id : null
  const userEmail = user ? user.email : null
  const metaName = user && user.user_metadata ? user.user_metadata.full_name : ''

  useEffect(() => {
    if (!supabase || !userId) {
      setProfile(null)
      return
    }
    let cancelled = false
    setProfileLoading(true)

    async function load() {
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
      if (cancelled) return
      if (data) {
        setProfile(data)
      } else {
        const { data: created } = await supabase
          .from('profiles')
          .insert({ id: userId, full_name: metaName || '', email: userEmail })
          .select()
          .maybeSingle()
        if (!cancelled) setProfile(created || null)
      }
      if (!cancelled) setProfileLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [userId, userEmail, metaName])

  const loadMembership = useCallback(async () => {
    if (!supabase || !userId) {
      setMembership(null)
      setMembershipLoading(false)
      return
    }
    setMembershipLoading(true)
    const { data } = await supabase
      .from('institution_members')
      .select('role, department_id, class_id, institution_id')
      .eq('user_id', userId)
      .maybeSingle()
    setMembership(data || null)
    setMembershipLoading(false)
  }, [userId])

  useEffect(() => {
    loadMembership()
  }, [loadMembership])

  async function signUp(email, password, details) {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: details,
        emailRedirectTo: SITE() + 'login',
      },
    })
  }

  async function isIdTaken(loginId) {
    const { data, error } = await supabase.rpc('login_id_taken', { login_id: loginId })
    if (error) return { error }
    return { taken: Boolean(data) }
  }

  // loginId can be an email, a roll number or an employee ID
  async function signIn(loginId, password) {
    const value = loginId.trim()
    let email = value
    if (!value.includes('@')) {
      const { data } = await supabase.rpc('login_email_for', { login_id: value })
      if (!data) {
        return { error: { message: 'Invalid login credentials' } }
      }
      email = data
    }
    return supabase.auth.signInWithPassword({ email, password })
  }

  async function signOut() {
    return supabase.auth.signOut()
  }

  async function sendPasswordReset(email) {
    return supabase.auth.resetPasswordForEmail(email, { redirectTo: SITE() + 'reset-password' })
  }

  async function changePassword(newPassword) {
    return supabase.auth.updateUser({ password: newPassword, data: { password_changed: true } })
  }

  async function updateProfile(fields) {
    const clean = {}
    if (fields.full_name !== undefined) clean.full_name = fields.full_name
    if (fields.phone !== undefined) clean.phone = fields.phone
    const { data, error } = await supabase
      .from('profiles')
      .update(clean)
      .eq('id', userId)
      .select()
      .maybeSingle()
    if (!error && data) setProfile(data)
    return { data, error }
  }

  const value = {
    session,
    user,
    profile,
    membership,
    loading,
    profileLoading,
    membershipLoading,
    reloadMembership: loadMembership,
    signUp,
    isIdTaken,
    signIn,
    signOut,
    sendPasswordReset,
    changePassword,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
