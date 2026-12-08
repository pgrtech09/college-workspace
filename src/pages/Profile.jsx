import { useEffect, useState } from 'react'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import { isProfileComplete, useAuth } from '../app/providers/AuthProvider.jsx'
import { roleLabel } from '../config/navigation.js'
import NotificationSettings from '../components/ui/NotificationSettings.jsx'
import PushSettings from '../components/ui/PushSettings.jsx'

function Detail({ label, value }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-ink-400">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-ink-900">{value}</p>
    </div>
  )
}

export default function Profile() {
  const { user, profile, membership, updateProfile, changePassword } = useAuth()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pwMessage, setPwMessage] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwBusy, setPwBusy] = useState(false)

  useEffect(() => {
    setFullName(profile && profile.full_name ? profile.full_name : '')
    setPhone(profile && profile.phone ? profile.phone : '')
  }, [profile])

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    setBusy(true)
    const { error: err } = await updateProfile({
      full_name: fullName.trim(),
      phone: phone.trim() || null,
    })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('profiles_phone_check')
          ? 'Enter a valid phone number (digits, +, spaces, brackets or dashes, 7 to 20 characters).'
          : err.message
      )
    } else {
      setMessage('Profile saved.')
    }
  }

  async function handlePassword(e) {
    e.preventDefault()
    setPwMessage('')
    setPwError('')
    if (newPassword !== confirm) {
      setPwError('Passwords do not match.')
      return
    }
    setPwBusy(true)
    const { error: err } = await changePassword(newPassword)
    setPwBusy(false)
    if (err) {
      setPwError(err.message)
      return
    }
    setNewPassword('')
    setConfirm('')
    setPwMessage('Password changed.')
  }

  const p = profile || {}
  const realRole = membership ? membership.role : null
  const isStudent = realRole === 'student' || (!realRole && p.role_type === 'student')
  const isMgmt = realRole === 'management'

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">My profile</h1>
      <p className="mt-1 text-sm text-ink-500">Your personal details.</p>

      {!isProfileComplete(profile) && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Add your name and phone number to complete your profile.
        </p>
      )}

      <div className="card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Registration details</h2>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {realRole ? roleLabel(realRole) : 'Waiting for role'}
          </span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Detail label="Roll number" value={p.roll_number} />
          <Detail label="Employee ID" value={p.employee_id} />
          {isStudent && <Detail label="Father's name" value={p.father_name} />}
          {isStudent && <Detail label="Date of birth" value={p.dob} />}
          {!isMgmt && <Detail label="Department" value={p.department} />}
          {!isMgmt && <Detail label="Year" value={p.year_of_study ? 'Year ' + p.year_of_study : ''} />}
          {!isMgmt && <Detail label="Section" value={p.section} />}
          {isStudent && <Detail label="Semester" value={p.semester ? 'Semester ' + p.semester : ''} />}
          {isStudent && <Detail label="Batch" value={p.batch} />}
          {!isMgmt && <Detail label="Subjects" value={p.subjects} />}
        </div>
        <p className="mt-4 text-xs text-ink-500">
          Your role is assigned by College Management. To correct these details, contact your college office.
        </p>
      </div>

      <form onSubmit={handleSave} className="card mt-6 space-y-4 p-6">
        <div>
          <label htmlFor="pemail" className="label">Email</label>
          <input id="pemail" type="email" value={user ? user.email : ''} disabled className="input opacity-70" />
          <p className="mt-1 text-xs text-ink-500">Your email cannot be changed here.</p>
        </div>
        <div>
          <label htmlFor="pname" className="label">Full name</label>
          <input id="pname" type="text" required maxLength={100} value={fullName}
            onChange={(e) => setFullName(e.target.value)} className="input" />
        </div>
        <div>
          <label htmlFor="pphone" className="label">Phone number</label>
          <input id="pphone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210" className="input" />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? 'Saving...' : 'Save changes'}
        </button>
        {message && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </form>
      <NotificationSettings />
      <PushSettings />
      {isStudent ? (
        <div className="card mt-6 p-6">
          <h2 className="font-semibold">Password</h2>
          <p className="mt-1 text-sm text-ink-500">
            Your password is your date of birth in DDMMYYYY format.
          </p>
        </div>
      ) : (
        <form onSubmit={handlePassword} className="card mt-6 space-y-4 p-6">
          <h2 className="font-semibold">Change password</h2>
          <div>
            <label htmlFor="newpw" className="label">New password</label>
            <PasswordInput id="newpw" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters" minLength={8} autoComplete="new-password" />
          </div>
          <div>
            <label htmlFor="confirmpw" className="label">Confirm new password</label>
            <PasswordInput id="confirmpw" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              placeholder="Type it again" minLength={8} autoComplete="new-password" />
          </div>
          <button type="submit" disabled={pwBusy} className="btn btn-secondary">
            {pwBusy ? 'Saving...' : 'Change password'}
          </button>
          {pwMessage && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{pwMessage}</p>}
          {pwError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{pwError}</p>}
        </form>
      )}
    </div>
  )
}
