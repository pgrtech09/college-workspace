import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

export default function Teaching() {
  const { membership } = useAuth()
  const role = membership ? membership.role : ''
  const myDept = membership ? membership.department_id : null
  const isHod = role === 'hod'

  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [classes, setClasses] = useState([])
  const [depts, setDepts] = useState([])
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [facultyId, setFacultyId] = useState('')
  const [classId, setClassId] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [s, t, c, d, a] = await Promise.all([
      supabase.from('subjects').select('id, name, code, department_id').order('name'),
      supabase.from('subject_faculty').select('subject_id, faculty_id, profiles(full_name, email)'),
      supabase.from('classes').select('id, department_id, year, section').order('year').order('section'),
      supabase.from('departments').select('id, name'),
      supabase
        .from('teaching_assignments')
        .select('id, subject_id, faculty_id, class_id, subject:subjects(name, department_id), faculty:profiles(full_name, email), class:classes(year, section, department_id)')
        .order('created_at', { ascending: false }),
    ])
    if (a.error) setError(a.error.message)
    setSubjects(s.data || [])
    setTeachers(t.data || [])
    setClasses(c.data || [])
    setDepts(d.data || [])
    setRows(a.data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const deptName = (id) => {
    const d = depts.find((x) => x.id === id)
    return d ? d.name : ''
  }
  const who = (p) => (p && (p.full_name || p.email)) || 'Faculty'

  const mySubjects = isHod ? subjects.filter((s) => s.department_id === myDept) : []
  const chosen = subjects.find((s) => s.id === subjectId)
  const teacherOptions = teachers.filter((t) => t.subject_id === subjectId)
  const classOptions = chosen ? classes.filter((c) => c.department_id === chosen.department_id) : []

  async function assign(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase
      .from('teaching_assignments')
      .insert({ subject_id: subjectId, faculty_id: facultyId, class_id: classId })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('duplicate')
          ? 'Already assigned to that class.'
          : err.message.includes('row-level security')
          ? 'Only the HOD of this department can assign.'
          : err.message
      )
      return
    }
    setClassId('')
    setMessage('Assigned. The faculty has been notified.')
    load()
  }

  async function remove(id) {
    if (!window.confirm('Remove this assignment?')) return
    setError('')
    setMessage('')
    const { data, error: err } = await supabase.from('teaching_assignments').delete().eq('id', id).select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('Only the HOD of this department can remove it.')
    load()
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Teaching</h1>
      <p className="mt-1 text-sm text-ink-500">
        {isHod && 'Assign confirmed teachers to a department, year and section.'}
        {role === 'management' && 'Who teaches which subject in which class. Only HODs assign.'}
        {(role === 'faculty' || role === 'incharge') && 'The subjects and classes you teach.'}
        {role === 'student' && 'Who teaches your class.'}
      </p>

      {isHod && (
        <form onSubmit={assign} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">Assign a teacher to a class</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="tsub" className="label">Subject</label>
              <select id="tsub" required value={subjectId}
                onChange={(e) => { setSubjectId(e.target.value); setFacultyId(''); setClassId('') }}
                className="input">
                <option value="">Choose...</option>
                {mySubjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tfac" className="label">Confirmed teacher</label>
              <select id="tfac" required value={facultyId} onChange={(e) => setFacultyId(e.target.value)}
                disabled={!subjectId} className="input">
                <option value="">{subjectId ? 'Choose...' : 'Choose a subject first'}</option>
                {teacherOptions.map((t) => (
                  <option key={t.faculty_id} value={t.faculty_id}>{who(t.profiles)}</option>
                ))}
              </select>
              {subjectId && teacherOptions.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">No confirmed teacher. Approve a request on Subjects first.</p>
              )}
            </div>
            <div>
              <label htmlFor="tcls" className="label">Year and section</label>
              <select id="tcls" required value={classId} onChange={(e) => setClassId(e.target.value)}
                disabled={!subjectId} className="input">
                <option value="">{subjectId ? 'Choose...' : 'Choose a subject first'}</option>
                {classOptions.map((c) => (
                  <option key={c.id} value={c.id}>Year {c.year} · Section {c.section}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Assigning...' : 'Assign'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="book" title="No assignments yet"
            text={isHod ? 'Assign your first teacher above.' : 'Teaching assignments appear here.'} />
        </div>
      ) : (
        <div className="card mt-6 divide-y divide-ink-200">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-ink-900">
                  {r.subject ? r.subject.name : 'Subject'} · {who(r.faculty)}
                </p>
                <p className="text-sm text-ink-500">
                  {r.class ? deptName(r.class.department_id) + ' · Year ' + r.class.year + ' · Section ' + r.class.section : ''}
                </p>
              </div>
              {isHod && r.subject && r.subject.department_id === myDept && (
                <button type="button" onClick={() => remove(r.id)} className="btn btn-ghost px-3 py-1.5 text-red-600">
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
