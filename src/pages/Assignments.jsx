import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { formatDateTime } from '../config/format.js'

const MAX_BYTES = 10 * 1024 * 1024

function localDate(iso) {
  const d = new Date(iso)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

const isLate = (submittedAt, due) => Boolean(submittedAt && due && localDate(submittedAt) > due)

async function openFile(path, setError) {
  const { data, error } = await supabase.storage.from('submissions').createSignedUrl(path, 120)
  if (error || !data) {
    setError('Could not open the file.')
    return
  }
  window.open(data.signedUrl, '_blank', 'noopener')
}

function GradeRow({ row, max, canGrade, due, onDone, onError }) {
  const [marks, setMarks] = useState(row.marks === null || row.marks === undefined ? '' : String(row.marks))
  const [feedback, setFeedback] = useState(row.feedback || '')
  const [busy, setBusy] = useState(false)

  async function save() {
    onError('')
    setBusy(true)
    const { error } = await supabase.rpc('grade_submission', {
      sid: row.submission_id,
      p_marks: Number(marks),
      p_feedback: feedback,
    })
    setBusy(false)
    if (error) {
      onError(error.message)
      return
    }
    onDone()
  }

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink-900">
          {row.full_name || 'Student'} <span className="text-ink-400">{row.roll_number}</span>
        </p>
        {!row.submission_id ? (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Not submitted</span>
        ) : (
          <span
            className={
              'rounded-full px-3 py-1 text-xs font-semibold ' +
              (row.status === 'graded' ? 'bg-brand-50 text-brand-700' : 'bg-green-50 text-green-700')
            }
          >
            {row.status === 'graded' ? 'Graded ' + row.marks + '/' + max : 'Submitted'}
            {isLate(row.submitted_at, due) ? ' · Late' : ''}
          </span>
        )}
      </div>

      {row.submission_id && (
        <>
          <p className="mt-1 text-xs text-ink-500">{formatDateTime(row.submitted_at)}</p>
          {row.note && <p className="mt-2 whitespace-pre-line rounded-lg bg-ink-50 p-3 text-sm text-ink-700">{row.note}</p>}
          {row.file_path && (
            <button type="button" onClick={() => openFile(row.file_path, onError)}
              className="mt-2 text-sm font-semibold text-brand-600">
              Open submitted file
            </button>
          )}
          {canGrade && (
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <input type="number" min="0" max={max} step="0.5" value={marks}
                onChange={(e) => setMarks(e.target.value)} placeholder={'Marks / ' + max}
                disabled={row.status === 'graded'} className="input" />
              <input type="text" maxLength={1000} value={feedback} onChange={(e) => setFeedback(e.target.value)}
                placeholder="Feedback" disabled={row.status === 'graded'} className="input sm:col-span-2" />
              {row.status !== 'graded' ? (
                <button type="button" onClick={save} disabled={busy || marks === ''} className="btn btn-primary">
                  {busy ? 'Saving...' : 'Save grade'}
                </button>
              ) : (
                <span className="self-center text-xs text-ink-500">Locked after grading</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function StudentSubmit({ a, userId, onDone, onError }) {
  const [file, setFile] = useState(null)
  const [note, setNote] = useState(a.my_note || '')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    onError('')
    if (!file && !note.trim()) {
      onError('Add a file or write a note.')
      return
    }
    if (file && file.size > MAX_BYTES) {
      onError('The file is larger than 10 MB.')
      return
    }
    setBusy(true)
    let path = null
    if (file) {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80)
      path = a.id + '/' + userId + '/' + Date.now() + '-' + safe
      const up = await supabase.storage.from('submissions').upload(path, file)
      if (up.error) {
        setBusy(false)
        onError(up.error.message)
        return
      }
    }
    const { error } = await supabase.rpc('submit_work', { aid: a.id, p_path: path, p_note: note })
    setBusy(false)
    if (error) {
      onError(error.message)
      return
    }
    onDone('Work submitted.')
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t border-ink-200 pt-4">
      <div>
        <label className="label" htmlFor={'f' + a.id}>File (PDF, Word, PowerPoint, Excel, image or ZIP, up to 10 MB)</label>
        <input id={'f' + a.id} type="file" onChange={(e) => setFile(e.target.files[0] || null)}
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.zip,.txt" className="input" />
      </div>
      <div>
        <label className="label" htmlFor={'n' + a.id}>Note (optional)</label>
        <textarea id={'n' + a.id} rows={2} maxLength={2000} value={note}
          onChange={(e) => setNote(e.target.value)} className="input" />
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary">
        {busy ? 'Submitting...' : a.my_status ? 'Re-submit' : 'Submit work'}
      </button>
    </form>
  )
}

export default function Assignments() {
  const { user, membership, membershipLoading } = useAuth()
  const role = membership ? membership.role : ''
  const userId = user ? user.id : null
  const isStudent = role === 'student'
  const canCreate = role === 'faculty' || role === 'incharge'

  const [items, setItems] = useState([])
  const [teachings, setTeachings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [teachingId, setTeachingId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [due, setDue] = useState('')
  const [maxMarks, setMaxMarks] = useState('100')
  const [openId, setOpenId] = useState(null)
  const [rows, setRows] = useState([])

  const load = useCallback(async () => {
    if (!role) return
    const a = await supabase.rpc('list_assignments')
    if (a.error) setError(a.error.message)
    setItems(a.data || [])
    if (canCreate) {
      const t = await supabase
        .from('teaching_assignments')
        .select('id, faculty_id, subject:subjects(name), class:classes(year, section)')
      setTeachings((t.data || []).filter((x) => x.faculty_id === userId))
    }
    setLoading(false)
  }, [role, canCreate, userId])

  useEffect(() => {
    load()
  }, [load])

  const loadRows = useCallback(async (aid) => {
    const r = await supabase.rpc('list_submissions', { aid })
    if (r.error) setError(r.error.message)
    setRows(r.data || [])
  }, [])

  async function toggle(a) {
    if (openId === a.id) {
      setOpenId(null)
      return
    }
    setOpenId(a.id)
    setRows([])
    if (!isStudent) loadRows(a.id)
  }

  async function create(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase.from('assignments').insert({
      teaching_id: teachingId,
      title: title.trim(),
      description: description.trim() || null,
      due_date: due || null,
      max_marks: Number(maxMarks) || 100,
    })
    setBusy(false)
    if (err) {
      setError(err.message.includes('row-level security') ? 'You can only create assignments for classes you teach.' : err.message)
      return
    }
    setTitle('')
    setDescription('')
    setDue('')
    setMessage('Assignment created. Students were notified.')
    load()
  }

  async function remove(id) {
    if (!window.confirm('Delete this assignment and all its submissions?')) return
    setError('')
    setMessage('')
    const { data, error: err } = await supabase.from('assignments').delete().eq('id', id).select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('Only the teacher or the HOD of this department can delete it.')
    else setMessage('Assignment deleted.')
    load()
  }

  if (membershipLoading) return <p className="text-sm text-ink-500">Loading...</p>
  if (!membership) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Assignments</h1>
        <div className="card mt-6">
          <EmptyState icon="shield" title="Waiting for your role" text="Assignments open once College Management assigns your role." />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Assignments</h1>
      <p className="mt-1 text-sm text-ink-500">
        {isStudent && 'Assignments for your class.'}
        {canCreate && 'Create assignments for the classes you teach and grade the work.'}
        {(role === 'hod' || role === 'management') && 'Assignments in your scope. Only the assigned teacher grades.'}
      </p>

      {canCreate && (
        <form onSubmit={create} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">New assignment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="at" className="label">Subject and class</label>
              <select id="at" required value={teachingId} onChange={(e) => setTeachingId(e.target.value)} className="input">
                <option value="">Choose...</option>
                {teachings.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.subject ? t.subject.name : 'Subject'} · Year {t.class ? t.class.year + ' ' + t.class.section : ''}
                  </option>
                ))}
              </select>
              {teachings.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">You have no class assignment. Your HOD assigns you on Teaching.</p>
              )}
            </div>
            <div>
              <label htmlFor="atitle" className="label">Title</label>
              <input id="atitle" type="text" required maxLength={200} value={title}
                onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 2 problems" className="input" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="adue" className="label">Due date</label>
              <input id="adue" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="amax" className="label">Maximum marks</label>
              <input id="amax" type="number" min="1" max="1000" value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)} className="input" />
            </div>
          </div>
          <div>
            <label htmlFor="adesc" className="label">Instructions (optional)</label>
            <textarea id="adesc" rows={3} maxLength={2000} value={description}
              onChange={(e) => setDescription(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Creating...' : 'Create assignment'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : items.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="tasks" title="No assignments yet"
            text={canCreate ? 'Create your first assignment above.' : 'Assignments appear here when teachers post them.'} />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((a) => {
            const overdue = a.due_date && !a.my_status && localDate(new Date().toISOString()) > a.due_date
            return (
              <div key={a.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-ink-900">{a.title}</h3>
                    <p className="mt-1 text-sm text-ink-500">
                      {a.subject_name} · {a.class_label} · {a.faculty_name} · {a.max_marks} marks
                    </p>
                    {a.due_date && (
                      <p className={'text-xs ' + (isStudent && overdue ? 'font-semibold text-red-600' : 'text-ink-500')}>
                        {isStudent && overdue ? 'Overdue: ' : 'Due '}
                        {a.due_date}
                      </p>
                    )}
                  </div>

                  {isStudent ? (
                    <span
                      className={
                        'rounded-full px-3 py-1 text-xs font-semibold ' +
                        (a.my_status === 'graded' ? 'bg-brand-50 text-brand-700'
                          : a.my_status ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700')
                      }
                    >
                      {a.my_status === 'graded' ? 'Graded ' + a.my_marks + '/' + a.max_marks
                        : a.my_status ? 'Submitted' + (isLate(a.my_submitted_at, a.due_date) ? ' · Late' : '')
                        : 'Not submitted'}
                    </span>
                  ) : (
                    <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-600">
                      {a.submitted_count} of {a.student_count} submitted
                    </span>
                  )}
                </div>

                {a.description && <p className="mt-3 whitespace-pre-line text-sm text-ink-600">{a.description}</p>}

                {isStudent && a.my_status === 'graded' && a.my_feedback && (
                  <p className="mt-3 rounded-lg bg-brand-50 p-3 text-sm text-ink-700">
                    <strong>Feedback:</strong> {a.my_feedback}
                  </p>
                )}
                {isStudent && a.my_file_path && (
                  <button type="button" onClick={() => openFile(a.my_file_path, setError)}
                    className="mt-2 text-sm font-semibold text-brand-600">
                    Open my file
                  </button>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {isStudent && a.my_status !== 'graded' && (
                    <button type="button" onClick={() => toggle(a)} className="btn btn-primary px-3 py-1.5">
                      {openId === a.id ? 'Close' : a.my_status ? 'Edit submission' : 'Submit work'}
                    </button>
                  )}
                  {!isStudent && (
                    <button type="button" onClick={() => toggle(a)} className="btn btn-secondary px-3 py-1.5">
                      {openId === a.id ? 'Hide students' : 'View students'}
                    </button>
                  )}
                  {(a.is_teacher || role === 'hod') && (
                    <button type="button" onClick={() => remove(a.id)} className="text-sm text-red-600">
                      Delete
                    </button>
                  )}
                </div>

                {isStudent && openId === a.id && (
                  <StudentSubmit a={a} userId={userId}
                    onError={setError}
                    onDone={(m) => { setMessage(m); setOpenId(null); load() }} />
                )}

                {!isStudent && openId === a.id && (
                  <div className="mt-4 divide-y divide-ink-200 rounded-lg border border-ink-200">
                    {rows.length === 0 ? (
                      <p className="p-4 text-sm text-ink-500">No students in this class yet.</p>
                    ) : (
                      rows.map((r) => (
                        <GradeRow key={r.student_id + ':' + r.status + ':' + r.marks} row={r} max={a.max_marks}
                          canGrade={a.is_teacher} due={a.due_date}
                          onError={setError} onDone={() => { loadRows(a.id); load() }} />
                      ))
                    )}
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
