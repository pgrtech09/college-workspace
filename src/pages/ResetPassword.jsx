import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import { useAuth } from '../app/providers/AuthProvider.jsx'

export default function ResetPassword() {
  const { session, loading, changePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const mismatch = confirm.length > 0 && password !== confirm

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    const { error: err } = await changePassword(password)
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    navigate('/app', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-ink-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Choose a new password</h1>

          {loading ? (
            <p className="mt-4 text-sm text-ink-500">Checking your link...</p>
          ) : !session ? (
            <>
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                This reset link is invalid or has expired. Request a new one.
              </p>
              <Link to="/forgot-password" className="btn btn-primary mt-4 w-full">
                Request a new link
              </Link>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="password" className="label">New password</label>
                <PasswordInput
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label htmlFor="confirm" className="label">Confirm new password</label>
                <PasswordInput
                  id="confirm"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Type it again"
                  minLength={8}
                  autoComplete="new-password"
                />
                {mismatch && <p className="mt-1.5 text-xs text-red-600">Passwords do not match.</p>}
              </div>
              <button type="submit" disabled={busy} className="btn btn-primary w-full">
                {busy ? 'Saving...' : 'Save new password'}
              </button>
            </form>
          )}

          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  )
}
