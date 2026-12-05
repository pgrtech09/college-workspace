import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import { dobToPassword, useAuth } from '../app/providers/AuthProvider.jsx'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js'

const TYPES = [
  { id: 'student', label: 'Student' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'incharge', label: 'Class In-charge' },
  { id: 'hod', label: 'HOD' },
  { id: 'management', label: 'College Management' },
]

const thisYear = new Date().getFullYear()
const BATCH_STARTS = Array.from({ length: 8 }, (_, i) => thisYear - 5 + i)

function todayIso() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

export default function Register() {
  const { signUp, isIdTaken, session } = useAuth()
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])
  const [classes, setClasses] = useState([])

  const [type, setType] = useState('student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [loginId, setLoginId] = useState('')
  const [fatherName, setFatherName] = useState('')
  const [dob, setDob] = useState('')
  const [deptId, setDeptId] = useState('')
  const [classId, setClassId] = useState('')
  const [department, setDepartment] = useState('')
  const [year, setYear] = useState('1')
  const [section, setSection] = useState('')
  const [semester, setSemester] = useState('1')
  const [batchStart, setBatchStart] = useState(String(thisYear))
  const [subjects, setSubjects] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let cancelled = false
    Promise.all([
      supabase.from('departments').select('id, name').order('name'),
      supabase.from('classes').select('id, department_id, year, section').order('year').order('section'),
    ]).then(([d, c]) => {
      if (cancelled) return
      setDepartments(d.error ? [] : d.data || [])
      setClasses(c.error ? [] : c.data || [])
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (session) return <Navigate to="/app" replace />

  const isStudent = type === 'student'
  const needsDept = isStudent || type === 'incharge' || type === 'hod'
  const needsClass = isStudent || type === 'incharge'
  const dropdowns = departments.length > 0
  const mismatch = !isStudent && confirm.length > 0 && password !== confirm
  const classOptions = classes.filter((c) => c.department_id === deptId)

  function changeType(next) {
    setType(next)
    setError('')
    setInfo('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')

    let pass = password
    if (isStudent) {
      if (!dob) {
        setError('Enter your date of birth.')
        return
      }
      const age = new Date().getFullYear() - Number(dob.slice(0, 4))
      if (dob > todayIso() || age < 14 || age > 80) {
        setError('Please check your date of birth.')
        return
      }
      pass = dobToPassword(dob)
    } else if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)
    const check = await isIdTaken(loginId)
    if (check.error) {
      setBusy(false)
      setError('Could not check your ID. Please try again.')
      return
    }
    if (check.taken) {
      setBusy(false)
      setError((isStudent ? 'That roll number' : 'That employee ID') + ' is already registered.')
      return
    }

    const details = {
      role_type: type,
      full_name: fullName.trim(),
      phone: phone.trim(),
    }

    if (needsDept) {
      if (dropdowns) {
        const dept = departments.find((d) => d.id === deptId)
        details.department = dept ? dept.name : ''
        details.department_id = deptId
        if (needsClass) {
          const cls = classes.find((c) => c.id === classId)
          if (cls) {
            details.class_id = cls.id
            details.year_of_study = cls.year
            details.section = cls.section
          }
        }
      } else {
        details.department = department.trim()
        if (needsClass) {
          details.year_of_study = Number(year)
          details.section = section.trim()
        }
      }
    }

    if (isStudent) {
      details.roll_number = loginId.trim()
      details.father_name = fatherName.trim()
      details.dob = dob
      details.semester = Number(semester)
      details.batch = batchStart + '-' + (Number(batchStart) + 4)
    } else {
      details.employee_id = loginId.trim()
      if (type === 'faculty') details.subjects = subjects.trim()
    }

    const { data, error: err } = await signUp(email.trim(), pass, details)
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    if (data.session) {
      navigate('/app', { replace: true })
    } else {
      setInfo('Account created. Check your email and click the confirmation link, then log in.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-ink-50 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-ink-500">Choose who you are, then fill in your details.</p>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3" role="tablist" aria-label="Who are you">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={type === t.id}
                onClick={() => changeType(t.id)}
                className={
                  'rounded-lg px-3 py-2 text-sm font-semibold transition ' +
                  (type === t.id
                    ? 'bg-brand-600 text-white'
                    : 'border border-ink-200 bg-white text-ink-600 hover:bg-ink-50')
                }
              >
                {t.label}
              </button>
            ))}
          </div>

          {!isStudent && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              Staff roles are assigned by College Management. After you register you will see a
              "waiting for role" screen until your role is assigned.
            </p>
          )}

          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY under GitHub
              Settings, Secrets and variables, Actions, Variables, then re-run the deployment.
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input id="name" type="text" required maxLength={100} value={fullName}
                onChange={(e) => setFullName(e.target.value)} className="input" />
            </div>

            {isStudent && (
              <div>
                <label htmlFor="father" className="label">Father's name</label>
                <input id="father" type="text" required maxLength={100} value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)} className="input" />
              </div>
            )}

            <div>
              <label htmlFor="loginid" className="label">{isStudent ? 'Roll number' : 'Employee ID'}</label>
              <input id="loginid" type="text" required maxLength={30} value={loginId}
                onChange={(e) => setLoginId(e.target.value)} className="input" />
              <p className="mt-1 text-xs text-ink-500">You will log in with this.</p>
            </div>

            {isStudent && (
              <div>
                <label htmlFor="dob" className="label">Date of birth</label>
                <input id="dob" type="date" required max={todayIso()} value={dob}
                  onChange={(e) => setDob(e.target.value)} className="input" />
                <p className="mt-1 text-xs text-ink-500">
                  Your date of birth in DDMMYYYY format (for example 05032006) is your password.
                </p>
              </div>
            )}

            {needsDept && dropdowns && (
              <div>
                <label htmlFor="dept" className="label">Department</label>
                <select id="dept" required value={deptId}
                  onChange={(e) => {
                    setDeptId(e.target.value)
                    setClassId('')
                  }}
                  className="input">
                  <option value="">Choose your department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}

            {needsClass && dropdowns && (
              <div>
                <label htmlFor="class" className="label">Class</label>
                <select id="class" required value={classId} onChange={(e) => setClassId(e.target.value)}
                  disabled={!deptId} className="input">
                  <option value="">{deptId ? 'Choose your year and section' : 'Choose a department first'}</option>
                  {classOptions.map((c) => (
                    <option key={c.id} value={c.id}>Year {c.year} · Section {c.section}</option>
                  ))}
                </select>
                {deptId && classOptions.length === 0 && (
                  <p className="mt-1 text-xs text-amber-700">
                    No classes in this department yet. Ask College Management to create them.
                  </p>
                )}
              </div>
            )}

            {needsDept && !dropdowns && (
              <>
                <div>
                  <label htmlFor="deptText" className="label">Department</label>
                  <input id="deptText" type="text" required maxLength={100} value={department}
                    onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Computer Science" className="input" />
                </div>
                {needsClass && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="year" className="label">Year</label>
                      <select id="year" value={year} onChange={(e) => setYear(e.target.value)} className="input">
                        {[1, 2, 3, 4].map((y) => (
                          <option key={y} value={y}>Year {y}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="section" className="label">Section</label>
                      <input id="section" type="text" required maxLength={20} value={section}
                        onChange={(e) => setSection(e.target.value)} placeholder="e.g. A" className="input" />
                    </div>
                  </div>
                )}
              </>
            )}

            {isStudent && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sem" className="label">Semester</label>
                  <select id="sem" value={semester} onChange={(e) => setSemester(e.target.value)} className="input">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="batch" className="label">Batch</label>
                  <select id="batch" value={batchStart} onChange={(e) => setBatchStart(e.target.value)} className="input">
                    {BATCH_STARTS.map((b) => (
                      <option key={b} value={b}>{b} to {b + 4}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {type === 'faculty' && (
              <div>
                <label htmlFor="subjects" className="label">Subjects you teach</label>
                <input id="subjects" type="text" required maxLength={300} value={subjects}
                  onChange={(e) => setSubjects(e.target.value)}
                  placeholder="e.g. Data Structures, DBMS" className="input" />
                <p className="mt-1 text-xs text-ink-500">Separate subjects with commas.</p>
              </div>
            )}

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" required value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" className="input" />
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone number</label>
              <input id="phone" type="tel" required value={phone}
                onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="input" />
            </div>

            {!isStudent && (
              <>
                <div>
                  <label htmlFor="password" className="label">Password</label>
                  <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters" minLength={8} autoComplete="new-password" />
                </div>
                <div>
                  <label htmlFor="confirm" className="label">Confirm password</label>
                  <PasswordInput id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Type the password again" minLength={8} autoComplete="new-password" />
                  {mismatch && <p className="mt-1.5 text-xs text-red-600">Passwords do not match.</p>}
                </div>
              </>
            )}

            <button type="submit" disabled={busy || !isSupabaseConfigured} className="btn btn-primary w-full">
              {busy ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {info && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{info}</p>}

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
