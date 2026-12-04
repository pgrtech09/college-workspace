import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

export default function Classes() {
  const { membership } = useAuth()
  const role = membership ? membership.role : ''
  const canManage = role === 'management' || role === 'hod'

  const [departments, setDepartments] = useState([])
  const [classes, setClasses] = useState([])
  const [incharges, setIncharges] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deptId, setDeptId] = useState('')
  const [year, setYear] = useState('1')
  const [section, setSection] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [d, c, m] = await Promise.all([
      supabase.from('departments').select('id, name').order('name'),
      supabase.from('classes').select('*').order('year').order('section'),
      supabase.from('institution_members').select('class_id, profiles(full_name)').eq('role', 'incharge'),
    ])
    if (c.error) setError(c.error.message)
    setDepartments(d.data || [])
    setClasses(c.data || [])
    const map = {}
    ;(m.data || []).forEach((x) => {
      if (x.class_id) map[x.class_id] = x.profiles ? x.profiles.full_name : ''
    })
    setIncharges(map)
    setDeptId((prev) => {
      if (prev) return prev
      if (role === 'hod' && membership && membership.department_id) return membership.department_id
      return d.data && d.data.length > 0 ? d.data[0].id : ''
    })
    setLoading(false)
  }, [role, membership])

  useEffect(() => {
    load()
  }, [load])

  const deptName = (id) => {
    const d = departments.find((x) => x.id === id)
    return d ? d.name : ''
  }

  async function addClass(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase
      .from('classes')
      .insert({ department_id: deptId, year: Number(year), section: section.trim() })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('duplicate')
          ? 'That class already exists.'
          : err.message.includes('row-level security')
          ? 'You can only add classes to your own department.'
          : err.message
      )
      return
    }
    setSection('')
    setMessage('Class added.')
    load()
  }

  async function remove(c) {
    if (!window.confirm('Delete Year ' + c.year + ' Section ' + c.section + '?')) return
    setError('')
    setMessage('')
    const { data, error: err } = await supabase.from('classes').delete().eq('id', c.id).select()
    if (err) setError(err.message)
    else if (!data || data.length === 0) setError('You do not have permission to delete this.')
    else setMessage('Class deleted.')
    load()
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Classes and sections</h1>
      <p className="mt-1 text-sm text-ink-500">
        Each class is a department, a year and a section.
        {!canManage && ' Only College Management and HODs can change classes.'}
      </p>

      {canManage && (
        <form onSubmit={addClass} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">Add a class</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cdept" className="label">Department</label>
              <select id="cdept" required value={deptId} onChange={(e) => setDeptId(e.target.value)} className="input">
                <option value="">Choose...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cyear" className="label">Year</label>
              <select id="cyear" value={year} onChange={(e) => setYear(e.target.value)} className="input">
                {[1, 2, 3, 4].map((y) => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="csec" className="label">Section</label>
              <input id="csec" type="text" required maxLength={20} value={section}
                onChange={(e) => setSection(e.target.value)} placeholder="e.g. A" className="input" />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Adding...' : 'Add class'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : classes.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="layers" title="No classes yet" text="Classes appear here once they are created." />
        </div>
      ) : (
        <div className="card mt-6 divide-y divide-ink-200">
          {classes.map((c) => (
            <div key={c.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-ink-900">
                  {deptName(c.department_id)} · Year {c.year} · Section {c.section}
                </p>
                <p className="text-sm text-ink-500">In-charge: {incharges[c.id] || 'Not assigned'}</p>
              </div>
              {canManage && (
                <button type="button" onClick={() => remove(c)} className="btn btn-ghost px-3 py-1.5 text-red-600">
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
