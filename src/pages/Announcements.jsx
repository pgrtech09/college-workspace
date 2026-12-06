import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { roleLabel } from '../config/navigation.js'
import { formatDateTime } from '../config/format.js'

const AUDIENCES = [
  { id: 'all', label: 'Everyone' },
  { id: 'staff', label: 'Staff only' },
  { id: 'students', label: 'Students only' },
]

export default function Announcements() {
  const { user, membership, membershipLoading } = useAuth()
  const role = membership ? membership.role : ''
  const myDept = membership ? membership.department_id : null
  const myClass = membership ? membership.class_id : null
  const userId = user ? user.id : null
  const canPost = Boolean(role) && role !== 'student'

  const [items, setItems] = useState([])
  const [depts, setDepts] = useState([])
  const [classes, setClasses] = useState([])
  const [teachClassIds, setTeachClassIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const [scope, setScope] = useState('class')
  const [deptId, setDeptId] = useState('')
  const [classId, setClassId] = useState('')
  const [audience, setAudience] = useState('all')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [fromId, setFromId] = useState(null)
  const [fromTitle, setFromTitle] = useState('')

  const load = useCallback(async () => {
    if (!role) return
    const [a, d, c] = await Promise.all([
      supabase.rpc('list_circulars'),
      supabase.from('departments').select('id, name').order('name'),
      supabase.from('classes').select('id, department_id, year, section').order('year').order('section'),
    ])
    if (a.error) setError(a.error.message)
    setItems(a.data || [])
    setDepts(d.data || [])
    setClasses(c.data || [])
    if (role === 'faculty') {
      const t = await supabase.from('teaching_assignments').select('class_id').eq('faculty_id', userId)
      setTeachClassIds((t.data || []).map((x) => x.class_id))
    }
    setLoading(false)
  }, [role, userId])

  useEffect(() => {
    load()
  }, [load])

  const deptName = (id) => {
    const d = depts.find((x) => x.id === id)
    return d ? d.name : ''
  }
  const classLabel = (c) => deptName(c.department_id) + ' · Year ' + c.year + ' · ' + c.section

  let allowedScopes = []
  let deptOptions = []
  let classOptions = []
  if (role === 'management') {
    allowedScopes = ['college', 'department', 'class']
    deptOptions = depts
    classOptions = classes
  } else if (role === 'hod') {
    allowedScopes = ['department', 'class']
    deptOptions = depts.filter((d) => d.id === myDept)
    classOptions = classes.filter((c) => c.department_id === myDept)
  } else if (role === 'incharge') {
    allowedScopes = ['class']
    classOptions = classes.filter((c) => c.id === myClass)
  } else if (role === 'faculty') {
    allowedScopes = ['class']
    classOptions = classes.filter((c) => teachClassIds.includes(c.id))
  }
  const useScope = allowedScopes.includes(scope) ? scope : allowedScopes[0]

  async function post(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase.rpc('post_circular', {
      p_title: title,
      p_body: body,
      p_scope: useScope,
      p_dept: useScope === 'department' ? deptId || null : null,
      p_class: useScope === 'class' ? classId || null : null,
      p_audience: audience,
      p_from: fromId,
    })
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    setTitle('')
    setBody('')
    setFromId(null)
    setFromTitle('')
    setMessage('Posted. Everyone in the audience has been notified.')
    load()
  }

  function forward(c) {
    setTitle(c.title.startsWith('Fwd: ') ? c.title : 'Fwd: ' + c.title)
    setBody(c.body || '')
    setFromId(c.id)
    setFromTitle(c.title)
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function remove(id) {
    if (!window.confirm('Delete this announcement?')) return
    setError('')
    setMessage('')
    const { data, error: err } = await supabase.from('circulars').delete().eq('id', id).select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('You cannot delete this announcement.')
    load()
  }

  if (membershipLoading) return <p className="text-sm text-ink-500">Loading...</p>
  if (!membership) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Announcements</h1>
        <div className="card mt-6">
          <EmptyState icon="shield" title="Waiting for your role" text="Announcements open once College Management assigns your role." />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">{role === 'management' ? 'Circulars and announcements' : 'Announcements'}</h1>
      <p className="mt-1 text-sm text-ink-500">
        {canPost ? 'Post to your audience, or forward something you received.' : 'Updates meant for you.'}
      </p>

      {canPost && (
        <form onSubmit={post} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">{fromId ? 'Forward announcement' : 'New announcement'}</h2>
          {fromId && (
            <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-700">
              Forwarding: {fromTitle}.{' '}
              <button type="button" className="font-semibold underline"
                onClick={() => { setFromId(null); setFromTitle(''); setTitle(''); setBody('') }}>
                Cancel
              </button>
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ascope" className="label">Send to</label>
              <select id="ascope" value={useScope} onChange={(e) => setScope(e.target.value)} className="input">
                {allowedScopes.includes('college') && <option value="college">Whole college</option>}
                {allowedScopes.includes('department') && <option value="department">A department</option>}
                {allowedScopes.includes('class') && <option value="class">A class</option>}
              </select>
            </div>
            {useScope === 'department' && (
              <div>
                <label htmlFor="adept" className="label">Department</label>
                <select id="adept" required value={deptId} onChange={(e) => setDeptId(e.target.value)} className="input">
                  <option value="">Choose...</option>
                  {deptOptions.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}
            {useScope === 'class' && (
              <div>
                <label htmlFor="aclass" className="label">Class</label>
                <select id="aclass" required value={classId} onChange={(e) => setClassId(e.target.value)} className="input">
                  <option value="">Choose...</option>
                  {classOptions.map((c) => (
                    <option key={c.id} value={c.id}>{classLabel(c)}</option>
                  ))}
                </select>
                {role === 'faculty' && classOptions.length === 0 && (
                  <p className="mt-1 text-xs text-amber-700">You have no class assignment yet.</p>
                )}
              </div>
            )}
            <div>
              <label htmlFor="aaud" className="label">Audience</label>
              <select id="aaud" value={audience} onChange={(e) => setAudience(e.target.value)} className="input">
                {AUDIENCES.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="atitle" className="label">Title</label>
            <input id="atitle" type="text" required maxLength={200} value={title}
              onChange={(e) => setTitle(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="abody" className="label">Message</label>
            <textarea id="abody" rows={4} maxLength={5000} value={body}
              onChange={(e) => setBody(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Posting...' : fromId ? 'Forward' : 'Post'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : items.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="bell" title="No announcements" text="Updates for you will appear here." />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-ink-900">{c.title}</h3>
                  <p className="text-xs text-ink-500">
                    {c.author_name}
                    {c.author_role ? ' (' + roleLabel(c.author_role) + ')' : ''} · {formatDateTime(c.created_at)}
                  </p>
                </div>
                <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-600">
                  {c.scope_label} · {AUDIENCES.find((a) => a.id === c.audience).label}
                </span>
              </div>
              {c.forwarded_from && (
                <p className="mt-2 text-xs font-semibold text-brand-600">
                  Forwarded from {c.forwarded_author || 'an earlier announcement'}
                </p>
              )}
              {c.body && <p className="mt-3 whitespace-pre-line text-sm text-ink-600">{c.body}</p>}
              <div className="mt-3 flex gap-3">
                {canPost && (
                  <button type="button" onClick={() => forward(c)} className="text-sm font-semibold text-brand-600">
                    Forward
                  </button>
                )}
                {(c.created_by === userId || role === 'management') && (
                  <button type="button" onClick={() => remove(c.id)} className="text-sm text-red-600">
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
