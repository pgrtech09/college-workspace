import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/ui/Logo.jsx'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { isSupabaseConfigured } from '../lib/supabaseClient.js'

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await sendPasswordReset(email.trim())
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    // Same message whether or not the account exists, so nobody can probe for accounts
    setSent(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-ink-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Reset your password</h1>
          <p className="mt-1 text-sm text-ink-500">
            Enter your email and we will send you a link to choose a new password.
          </p>

          {sent ? (
            <p className="mt-6 rounded-lg bg-green-50 p-3 text-sm text-green-800">
              If an account exists for that email, a reset link is on its way. Check your inbox and spam
              folder.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="label">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="input"
                />
              </div>
              <button type="submit" disabled={busy || !isSupabaseConfigured} className="btn btn-primary w-full">
                {busy ? 'Sending...' : 'Send reset link'}
              </button>
            </form>
          )}

          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <p className="mt-6 text-center text-sm text-ink-500">
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Back to log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
