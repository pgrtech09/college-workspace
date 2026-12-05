import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

export default function Subjects() {
  const { user, membership } = useAuth()
  const role = membership ? membership.role : ''
  const myDept = membership ? membership.department_id : null
  const userId = user ? user.id : null

  const canEditSubjects = role === 'management' || role === 'hod'
  const isHod = role === 'hod'
  const isFaculty = role === 'faculty' || role === 'incharge'

  const [departments, setDepartments] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [requests, setRequests] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deptId, setDeptId] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [pick, setPick] = useState({})

  const load = useCallback(async () => {
    const [d, s, t, r, m] = await Promise.all([
      supabase.from('departments').select('id, name').order('name'),
      supabase.from('subjects').select('*').order('name'),
      supabase.from('subject_faculty').select('subject_id, faculty_id, profiles(full_name)'),
      supabase
        .from('subject_requests')
        .select('id, subject_id, faculty_id, status, profiles:faculty_id(full_name, email)')
        .order('created_at', { ascending: false }),
      supabase
        .from('institution_members')
        .select('user_id, role, department_id, profiles(full_name, email)')
        .in('role', ['faculty', 'incharge']),
    ])
    if (s.error) setError(s.error.message)
    setDepartments(d.data || [])
    setSubjects(s.data || [])
    setTeachers(t.data || [])
    setRequests(r.data || [])
    setStaff(m.data || [])
    setDeptId((prev) => {
      if (prev) return prev
      if (role === 'hod' && myDept) return myDept
      return d.data && d.data.length > 0 ? d.data[0].id : ''
    })
    setLoading(false)
  }, [role, myDept])

  useEffect(() => {
    load()
  }, [load])

  const deptName = (id) => {
    const d = departments.find((x) => x.id === id)
    return d ? d.name : ''
  }
  const personName = (p) => (p && (p.full_name || p.email)) || 'Faculty'

  async function addSubject(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase
      .from('subjects')
      .insert({ department_id: deptId, name: name.trim(), code: code.trim() || null })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('duplicate')
          ? 'That subject already exists in this department.'
          : err.message.includes('row-level security')
          ? 'You can only add subjects to your own department.'
          : err.message
      )
      return
    }
    setName('')
    setCode('')
    setMessage('Subject added.')
    load()
  }

  async function removeSubject(s) {
    if (!window.confirm('Delete subject ' + s.name + '?')) return
    setError('')
    setMessage('')
    const { data, error: err } = await supabase.from('subjects').delete().eq('id', s.id).select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('You do not have permission to delete this.')
    load()
  }

  async function requestSubject(subjectId) {
    setError('')
    setMessage('')
    await supabase
      .from('subject_requests')
      .delete()
      .eq('subject_id', subjectId)
      .eq('faculty_id', userId)
      .eq('status', 'rejected')
    const { error: err } = await supabase.from('subject_requests').insert({ subject_id: subjectId })
    if (err) {
      setError(
        err.message.includes('row-level security')
          ? 'You can only request subjects in your own department.'
          : err.message.includes('duplicate')
          ? 'You already requested this subject.'
          : err.message
      )
      return
    }
    setMessage('Request sent to your HOD.')
    load()
  }

  async function withdraw(requestId) {
    setError('')
    const { error: err } = await supabase.from('subject_requests').delete().eq('id', requestId)
    if (err) setError(err.message)
    load()
  }

  async function decide(requestId, approve) {
    setError('')
    setMessage('')
    const { error: err } = await supabase.rpc('decide_subject_request', { req: requestId, approve })
    if (err) {
      setError(err.message)
      return
    }
    setMessage(approve ? 'Teacher confirmed for the subject.' : 'Request rejected.')
    load()
  }

  async function addTeacher(subjectId) {
    const facultyId = pick[subjectId]
    if (!facultyId) return
    setError('')
    setMessage('')
    const { error: err } = await supabase
      .from('subject_faculty')
      .insert({ subject_id: subjectId, faculty_id: facultyId })
    if (err) {
      setError(
        err.message.includes('duplicate')
          ? 'Already teaching this subject.'
          : err.message.includes('row-level security')
          ? 'Only the HOD of this department can assign teachers.'
          : err.message
      )
      return
    }
    setPick((p) => ({ ...p, [subjectId]: '' }))
    load()
  }

  async function removeTeacher(subjectId, facultyId) {
    setError('')
    const { data, error: err } = await supabase
      .from('subject_faculty')
      .delete()
      .eq('subject_id', subjectId)
      .eq('faculty_id', facultyId)
      .select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('Only the HOD of this department can remove teachers.')
    load()
  }

  const pending = requests.filter((r) => r.status === 'pending')
  const subjectName = (id) => {
    const s = subjects.find((x) => x.id === id)
    return s ? s.name : 'Subject'
  }
  const visibleSubjects = isFaculty && myDept ? subjects.filter((s) => s.department_id === myDept) : subjects

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Subjects</h1>
      <p className="mt-1 text-sm text-ink-500">
        {isFaculty && 'Request the subjects you teach. Your HOD confirms them.'}
        {isHod && 'Confirm who teaches each subject in your department.'}
        {role === 'management' && 'You can see who teaches each subject. Only the HOD assigns teachers.'}
        {role === 'student' && 'Subjects and their teachers.'}
      </p>

      {isHod && pending.length > 0 && (
        <div className="card mt-6 border-amber-200 p-5">
          <h2 className="font-semibold">Requests to confirm ({pending.length})</h2>
          <div className="mt-3 divide-y divide-ink-200">
            {pending.map((r) => (
              <div key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-ink-900">
                  <strong>{personName(r.profiles)}</strong> wants to teach <strong>{subjectName(r.subject_id)}</strong>
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => decide(r.id, true)} className="btn btn-primary px-3 py-1.5">
                    Approve
                  </button>
                  <button type="button" onClick={() => decide(r.id, false)} className="btn btn-secondary px-3 py-1.5">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {canEditSubjects && (
        <form onSubmit={addSubject} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">Add a subject</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sdept" className="label">Department</label>
              <select id="sdept" required value={deptId} onChange={(e) => setDeptId(e.target.value)} className="input">
                <option value="">Choose...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sname" className="label">Subject name</label>
              <input id="sname" type="text" required maxLength={100} value={name}
                onChange={(e) => setName(e.target.value)} placeholder="e.g. Data Structures" className="input" />
            </div>
            <div>
              <label htmlFor="scode" className="label">Code</label>
              <input id="scode" type="text" maxLength={20} value={code}
                onChange={(e) => setCode(e.target.value)} placeholder="e.g. CS201" className="input" />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Adding...' : 'Add subject'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : visibleSubjects.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="book" title="No subjects yet" text="Subjects appear here once they are created." />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visibleSubjects.map((s) => {
            const mine = teachers.filter((t) => t.subject_id === s.id)
            const myRequest = requests.find((r) => r.subject_id === s.id && r.faculty_id === userId)
            const teaching = mine.some((t) => t.faculty_id === userId)
            const canAssign = isHod && myDept === s.department_id
            const options = staff.filter(
              (p) => p.department_id === s.department_id && !mine.some((t) => t.faculty_id === p.user_id)
            )
            return (
              <div key={s.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-ink-900">
                      {s.name} {s.code && <span className="text-ink-400">({s.code})</span>}
                    </h3>
                    <p className="text-sm text-ink-500">{deptName(s.department_id)}</p>
                  </div>
                  {canEditSubjects && (
                    <button type="button" onClick={() => removeSubject(s)} className="text-sm text-red-600">
                      Delete
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {mine.length === 0 && <span className="text-sm text-ink-500">No confirmed teacher yet.</span>}
                  {mine.map((t) => (
                    <span key={t.faculty_id} className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                      {t.profiles && t.profiles.full_name ? t.profiles.full_name : 'Teacher'}
                      {canAssign && (
                        <button type="button" onClick={() => removeTeacher(s.id, t.faculty_id)} aria-label="Remove teacher">
                          &times;
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {isFaculty && !teaching && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {!myRequest || myRequest.status === 'rejected' ? (
                      <>
                        {myRequest && <span className="text-xs text-red-600">Rejected by HOD</span>}
                        <button type="button" onClick={() => requestSubject(s.id)} className="btn btn-secondary px-3 py-1.5">
                          Request to teach
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          Waiting for HOD
                        </span>
                        <button type="button" onClick={() => withdraw(myRequest.id)} className="text-xs text-red-600">
                          Withdraw
                        </button>
                      </>
                    )}
                  </div>
                )}
                {isFaculty && teaching && (
                  <p className="mt-3 text-xs font-semibold text-green-700">You teach this subject.</p>
                )}

                {canAssign && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <select
                      value={pick[s.id] || ''}
                      onChange={(e) => setPick((p) => ({ ...p, [s.id]: e.target.value }))}
                      className="input sm:max-w-xs"
                      aria-label="Choose teacher"
                    >
                      <option value="">Add a teacher directly...</option>
                      {options.map((p) => (
                        <option key={p.user_id} value={p.user_id}>
                          {personName(p.profiles)}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => addTeacher(s.id)} className="btn btn-secondary">
                      Add teacher
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
