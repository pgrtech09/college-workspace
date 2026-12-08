import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient.js'
import { useAuth } from '../../app/providers/AuthProvider.jsx'

const PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function keyToBytes(base64url) {
  const pad = '='.repeat((4 - (base64url.length % 4)) % 4)
  const raw = atob((base64url + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

export default function PushSettings() {
  const { user } = useAuth()
  const userId = user ? user.id : null
  const supported =
    typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

  const [subscribed, setSubscribed] = useState(false)
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported')
  const [installEvent, setInstallEvent] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supported) return
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setSubscribed(Boolean(sub)))
      .catch(() => {})
  }, [supported])

  useEffect(() => {
    function onPrompt(e) {
      e.preventDefault()
      setInstallEvent(e)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  async function enable() {
    setError('')
    setMessage('')
    if (!PUBLIC_KEY) {
      setError('Push is not configured yet (missing VITE_VAPID_PUBLIC_KEY).')
      return
    }
    setBusy(true)
    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result !== 'granted') {
        setError('Notifications are blocked. Allow them in your browser settings for this site.')
        setBusy(false)
        return
      }
      const reg = await navigator.serviceWorker.ready
      const sub =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(PUBLIC_KEY) }))
      const json = sub.toJSON()
      const { error: err } = await supabase.from('push_subscriptions').upsert(
        {
          user_id: userId,
          endpoint: json.endpoint,
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
          user_agent: navigator.userAgent.slice(0, 200),
        },
        { onConflict: 'endpoint' }
      )
      if (err) throw err
      setSubscribed(true)
      setMessage('Push notifications are on for this device.')
    } catch (e) {
      setError(e.message || 'Could not turn on push.')
    }
    setBusy(false)
  }

  async function disable() {
    setError('')
    setMessage('')
    setBusy(true)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
        await sub.unsubscribe()
      }
      setSubscribed(false)
      setMessage('Push notifications are off for this device.')
    } catch (e) {
      setError(e.message || 'Could not turn off push.')
    }
    setBusy(false)
  }

  async function install() {
    if (!installEvent) return
    installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null)
  }

  return (
    <div className="card mt-6 p-6">
      <h2 className="font-semibold">Push notifications and app</h2>

      {!supported ? (
        <p className="mt-3 text-sm text-ink-600">
          This browser does not support push. On iPhone or iPad, first use Share, then Add to Home Screen,
          and open the app from there (iOS 16.4 or newer).
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {subscribed ? (
            <button type="button" onClick={disable} disabled={busy} className="btn btn-secondary">
              Turn off push on this device
            </button>
          ) : (
            <button type="button" onClick={enable} disabled={busy || permission === 'denied'} className="btn btn-primary">
              {busy ? 'Working...' : 'Turn on push on this device'}
            </button>
          )}
          {installEvent && (
            <button type="button" onClick={install} className="btn btn-secondary">
              Install app
            </button>
          )}
        </div>
      )}

      {permission === 'denied' && (
        <p className="mt-3 text-sm text-amber-700">
          Notifications are blocked for this site. Change it in your browser's site settings, then try again.
        </p>
      )}
      {message && <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
      {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </div>
  )
}
