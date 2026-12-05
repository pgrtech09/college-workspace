import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { formatDateTime } from '../config/format.js'

export default function Materials() {
  const { user, membership } = useAuth()
  const role = membership ? membership.role : ''
  const myDept = membership ? membership.department_id : null
  const userId = user ? user.id : null
  const isHod = role === 'hod'
  const canPost = role === 'hod' || role === 'faculty' || role === 'incharge'

  const [items, setItems] = useState([])
  const [mySubjects, setMySubjects] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [subjectId, setSubjectId] = useState('')
  const [classId, setClassId] = useState('')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')

  const load = useCallback(async () => {
    const m = await supabase.rpc('list_materials')
    if (m.error) setError(m.error.message)
    setItems(m.data || [])

    if (canPost) {
      let subs = []
      if (isHod) {
        const s = await supabase.from('subjects').select('id, name, department_id').eq('department_id', myDept).order('name')
        subs = s.data || []
      } else {
        const s = await supabase
          .from('subject_faculty')
          .select('subject_id, subjects(id, name, department_id)')
          .eq('faculty_id', userId)
        subs = (s.data || []).map((x) => x.subjects).filter(Boolean)
      }
      setMySubjects(subs)
      const c = await supabase.from('classes').select('id, department_id, year, section').order('year').order('section')
      setClasses(c.data || [])
    }
    setLoading(false)
  }, [canPost, isHod, myDept, userId])

  useEffect(() => {
    load()
  }, [load])

  const chosen = mySubjects.find((s) => s.id === subjectId)
  const classOptions = chosen ? classes.filter((c) => c.department_id === chosen.department_id) : []

  async function post(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase.from('study_materials').insert({
      subject_id: subjectId,
      class_id: classId || null,
      title: title.trim(),
      url: url.trim(),
      description: description.trim() || null,
    })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('row-level security')
          ? 'You can only post for subjects you teach.'
          : err.message.includes('study_materials_url_check')
          ? 'The link must start with http:// or https://'
          : err.message
      )
      return
    }
    setTitle('')
    setUrl('')
    setDescription('')
    setMessage('Material shared. Students were notified.')
    load()
  }

  async function remove(id) {
    if (!window.confirm('Delete this material?')) return
    setError('')
    setMessage('')
    const { error: err } = await supabase.from('study_materials').delete().eq('id', id)
    if (err) setError(err.message)
    load()
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Study materials</h1>
      <p className="mt-1 text-sm text-ink-500">
        {canPost && 'Share notes and resources for the subjects you teach.'}
        {role === 'student' && 'Materials shared with your class.'}
        {role === 'management' && 'All materials. Only teachers and HODs post.'}
      </p>

      {canPost && (
        <form onSubmit={post} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">Share a material</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="msub" className="label">Subject</label>
              <select id="msub" required value={subjectId}
                onChange={(e) => { setSubjectId(e.target.value); setClassId('') }} className="input">
                <option value="">Choose...</option>
                {mySubjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {mySubjects.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">You have no confirmed subject yet. Request one on Subjects.</p>
              )}
            </div>
            <div>
              <label htmlFor="mcls" className="label">Share with</label>
              <select id="mcls" value={classId} onChange={(e) => setClassId(e.target.value)}
                disabled={!subjectId} className="input">
                <option value="">Whole department</option>
                {classOptions.map((c) => (
                  <option key={c.id} value={c.id}>Year {c.year} · Section {c.section}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="mtitle" className="label">Title</label>
            <input id="mtitle" type="text" required maxLength={200} value={title}
              onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 1 notes" className="input" />
          </div>
          <div>
            <label htmlFor="murl" className="label">Link</label>
            <input id="murl" type="url" required value={url} onChange={(e) => setUrl(e.target.value)}
              placeholder="https://drive.google.com/..." className="input" />
          </div>
          <div>
            <label htmlFor="mdesc" className="label">Note (optional)</label>
            <textarea id="mdesc" rows={2} maxLength={1000} value={description}
              onChange={(e) => setDescription(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Sharing...' : 'Share material'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : items.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="book" title="No materials yet"
            text={canPost ? 'Share your first material above.' : 'Materials from your teachers appear here.'} />
        </div>
      ) : (
        <div className="card mt-6 divide-y divide-ink-200">
          {items.map((m) => (
            <div key={m.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-ink-900">{m.title}</p>
                <p className="text-sm text-ink-500">
                  {m.subject_name} · {m.class_label} · {m.uploader_name} · {formatDateTime(m.created_at)}
                </p>
                {m.description && <p className="mt-1 text-sm text-ink-600">{m.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <a href={m.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary px-3 py-1.5">
                  Open
                </a>
                {(m.created_by === userId || isHod) && (
                  <button type="button" onClick={() => remove(m.id)} className="text-sm text-red-600">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
