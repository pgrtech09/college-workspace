import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient.js'
import { useAuth } from '../../app/providers/AuthProvider.jsx'

export default function NotificationSettings() {
  const { user } = useAuth()
  const userId = user ? user.id : null
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('notification_preferences')
      .select('email_enabled')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return
        setEnabled(data ? data.email_enabled : true)
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  async function change(next) {
    setError('')
    setMessage('')
    setEnabled(next)
    const { error: err } = await supabase
      .from('notification_preferences')
      .upsert({ user_id: userId, email_enabled: next, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    if (err) {
      setEnabled(!next)
      setError(err.message)
      return
    }
    setMessage(next ? 'Email notifications are on.' : 'Email notifications are off.')
  }

  return (
    <div className="card mt-6 p-6">
      <h2 className="font-semibold">Email notifications</h2>
      <label className="mt-3 flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={enabled} disabled={loading}
          onChange={(e) => change(e.target.checked)} className="mt-1 h-4 w-4" />
        <span className="text-sm text-ink-600">
          Email me when I get a notification (assignments, grades, announcements, requests). Important
          account alerts, such as role changes and leave decisions, are always sent. You still see everything
          in the bell.
        </span>
      </label>
      {message && <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
      {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </div>
  )
}
