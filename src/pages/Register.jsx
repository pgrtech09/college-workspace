import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/ui/Logo.jsx'

export default function Register() {
  const [notice, setNotice] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setNotice(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-ink-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-ink-500">Join your college on PGR WorkSphere.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input id="name" type="text" required placeholder="Your name" className="input" />
            </div>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" required placeholder="you@college.edu" className="input" />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input id="password" type="password" required minLength={8} placeholder="At least 8 characters" className="input" />
            </div>
            <button type="submit" className="btn btn-primary w-full">Create account</button>
          </form>

          {notice && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              Registration is connected in Phase 2. This screen is a preview for now.
            </p>
          )}

          <p className="mt-6 text-center text-sm text-ink-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
