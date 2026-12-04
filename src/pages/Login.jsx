import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { isSupabaseConfigured } from '../lib/supabaseClient.js'

export default function Login() {
  const { signIn, session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const from = location.state && location.state.from ? location.state.from : '/app'

  if (session) return <Navigate to={from} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await signIn(loginId, password)
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-ink-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-500">Log in to your college workspace.</p>

          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY under GitHub
              Settings, Secrets and variables, Actions, Variables, then re-run the deployment.
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="loginid" className="label">Roll number, Employee ID or email</label>
              <input
                id="loginid"
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                autoComplete="username"
                className="input"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="label">Password</label>
                <Link to="/forgot-password" className="mb-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
              />
              <p className="mt-1 text-xs text-ink-500">
                Students: your password is your date of birth as DDMMYYYY, until you change it.
              </p>
            </div>
            <button type="submit" disabled={busy || !isSupabaseConfigured} className="btn btn-primary w-full">
              {busy ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <p className="mt-6 text-center text-sm text-ink-500">
            New to PGR WorkSphere?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
