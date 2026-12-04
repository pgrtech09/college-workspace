import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

export default function Departments() {
  const { membership } = useAuth()
  const isMgmt = Boolean(membership && membership.role === 'management')

  const [institution, setInstitution] = useState(null)
  const [instName, setInstName] = useState('')
  const [departments, setDepartments] = useState([])
  const [classCount, setClassCount] = useState({})
  const [hods, setHods] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [i, d, c, h] = await Promise.all([
      supabase.from('institutions').select('id, name').limit(1).maybeSingle(),
      supabase.from('departments').select('*').order('name'),
      supabase.from('classes').select('department_id'),
      supabase.from('institution_members').select('department_id, profiles(full_name)').eq('role', 'hod'),
    ])
    if (d.error) setError(d.error.message)
    setInstitution(i.data || null)
    setInstName(i.data ? i.data.name : '')
    setDepartments(d.data || [])
    const counts = {}
    ;(c.data || []).forEach((x) => {
      counts[x.department_id] = (counts[x.department_id] || 0) + 1
    })
    setClassCount(counts)
    const map = {}
    ;(h.data || []).forEach((x) => {
      if (x.department_id) map[x.department_id] = x.profiles ? x.profiles.full_name : ''
    })
    setHods(map)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function saveInstitution(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    const { data, error: err } = await supabase
      .from('institutions')
      .update({ name: instName.trim() })
      .eq('id', institution.id)
      .select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('You do not have permission to change this.')
    else setMessage('College name saved.')
    load()
  }

  async function addDepartment(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase
      .from('departments')
      .insert({ name: name.trim(), code: code.trim() || null })
    setBusy(false)
    if (err) {
      setError(err.message.includes('duplicate') ? 'That department already exists.' : err.message)
      return
    }
    setName('')
    setCode('')
    setMessage('Department added.')
    load()
  }

  async function remove(d) {
    if (!window.confirm('Delete department ' + d.name + '?')) return
    setError('')
    setMessage('')
    const { data, error: err } = await supabase.from('departments').delete().eq('id', d.id).select()
    if (err) {
      setError(
        err.message.includes('foreign key')
          ? 'Delete its classes and subjects first.'
          : err.message
      )
    } else if (!data || data.length === 0) {
      setError('You do not have permission to delete this.')
    } else {
      setMessage('Department deleted.')
    }
    load()
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Departments</h1>
      <p className="mt-1 text-sm text-ink-500">
        {institution ? institution.name : 'Your college'}
        {!isMgmt && ' · Only College Management can change departments.'}
      </p>

      {isMgmt && institution && (
        <form onSubmit={saveInstitution} className="card mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="iname" className="label">College name</label>
            <input id="iname" type="text" required maxLength={150} value={instName}
              onChange={(e) => setInstName(e.target.value)} className="input" />
          </div>
          <button type="submit" className="btn btn-secondary">Save name</button>
        </form>
      )}

      {isMgmt && (
        <form onSubmit={addDepartment} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">Add a department</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="dname" className="label">Name</label>
              <input id="dname" type="text" required maxLength={100} value={name}
                onChange={(e) => setName(e.target.value)} placeholder="e.g. Computer Science" className="input" />
            </div>
            <div>
              <label htmlFor="dcode" className="label">Short code</label>
              <input id="dcode" type="text" maxLength={10} value={code}
                onChange={(e) => setCode(e.target.value)} placeholder="e.g. CSE" className="input" />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Adding...' : 'Add department'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : departments.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="building" title="No departments yet"
            text={isMgmt ? 'Add your first department above.' : 'College Management has not added departments yet.'} />
        </div>
      ) : (
        <div className="card mt-6 divide-y divide-ink-200">
          {departments.map((d) => (
            <div key={d.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-ink-900">
                  {d.name} {d.code && <span className="text-ink-400">({d.code})</span>}
                </p>
                <p className="text-sm text-ink-500">
                  HOD: {hods[d.id] || 'Not assigned'} · {classCount[d.id] || 0} classes
                </p>
              </div>
              {isMgmt && (
                <button type="button" onClick={() => remove(d)} className="btn btn-ghost px-3 py-1.5 text-red-600">
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
