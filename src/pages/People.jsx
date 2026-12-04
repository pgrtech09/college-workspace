import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { roleLabel } from '../config/navigation.js'

const ROLE_OPTIONS = [
  { id: 'management', label: 'College Management' },
  { id: 'hod', label: 'Head of Department' },
  { id: 'incharge', label: 'Class In-charge' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'student', label: 'Student' },
]

function friendly(message) {
  if (message.includes('one_hod_per_dept')) return 'That department already has a HOD.'
  if (message.includes('one_incharge_per_class')) return 'That class already has an in-charge.'
  return message
}

function PersonRow({ person, member, departments, classes, canEdit, onSaved, onError }) {
  const [role, setRole] = useState(member ? member.role : '')
  const [deptId, setDeptId] = useState(member && member.department_id ? member.department_id : '')
  const [classId, setClassId] = useState(member && member.class_id ? member.class_id : '')
  const [busy, setBusy] = useState(false)

  const deptName = (id) => {
    const d = departments.find((x) => x.id === id)
    return d ? d.name : ''
  }
  const classLabel = (c) => deptName(c.department_id) + ' · Year ' + c.year + ' · ' + c.section

  const typed = [
    person.department,
    person.year_of_study ? 'Year ' + person.year_of_study : '',
    person.section ? 'Section ' + person.section : '',
  ]
    .filter(Boolean)
    .join(' · ')

  async function save() {
    onError('')
    if (!role) {
      onError('Choose a role first.')
      return
    }
    setBusy(true)
    const payload = {
      user_id: person.id,
      role,
      department_id: role === 'hod' || role === 'faculty' ? deptId || null : null,
      class_id: role === 'incharge' || role === 'student' ? classId || null : null,
    }
    const { error } = await supabase.from('institution_members').upsert(payload, { onConflict: 'user_id' })
    setBusy(false)
    if (error) {
      onError(friendly(error.message))
      return
    }
    onSaved()
  }

  async function unassign() {
    if (!window.confirm('Remove the role of ' + (person.full_name || 'this person') + '?')) return
    onError('')
    setBusy(true)
    const { error } = await supabase.from('institution_members').delete().eq('user_id', person.id)
    setBusy(false)
    if (error) {
      onError(friendly(error.message))
      return
    }
    onSaved()
  }

  const loginId = person.roll_number || person.employee_id || ''

  return (
    <div className="p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium text-ink-900">{person.full_name || 'Unnamed user'}</p>
          <p className="truncate text-sm text-ink-500">
            {loginId} {loginId && '·'} {person.email}
          </p>
          <p className="mt-1 text-xs text-ink-500">
            {person.role_type && 'Requested: ' + roleLabel(person.role_type)}
            {typed && ' · Typed: ' + typed}
          </p>
        </div>

        {canEdit ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <select value={role} onChange={(e) => setRole(e.target.value)} className="input w-48 py-1.5" aria-label="Role">
              <option value="">Not assigned</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>

            {(role === 'hod' || role === 'faculty') && (
              <select value={deptId} onChange={(e) => setDeptId(e.target.value)} className="input w-52 py-1.5" aria-label="Department">
                <option value="">{role === 'hod' ? 'Choose department' : 'No department'}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            )}

            {(role === 'incharge' || role === 'student') && (
              <select value={classId} onChange={(e) => setClassId(e.target.value)} className="input w-60 py-1.5" aria-label="Class">
                <option value="">{role === 'incharge' ? 'Choose class' : 'No class'}</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{classLabel(c)}</option>
                ))}
              </select>
            )}

            <button type="button" onClick={save} disabled={busy} className="btn btn-primary px-3 py-1.5">
              {busy ? 'Saving...' : 'Save'}
            </button>
            {member && (
              <button type="button" onClick={unassign} disabled={busy} className="btn btn-ghost px-3 py-1.5 text-red-600">
                Remove role
              </button>
            )}
          </div>
        ) : (
          <div className="text-sm">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {member ? roleLabel(member.role) : 'Not assigned'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export default function People() {
  const { membership } = useAuth()
  const isMgmt = Boolean(membership && membership.role === 'management')

  const [people, setPeople] = useState([])
  const [members, setMembers] = useState([])
  const [departments, setDepartments] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const load = useCallback(async () => {
    const [p, m, d, c] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, email, role_type, roll_number, employee_id, department, year_of_study, section')
        .order('full_name')
        .limit(500),
      supabase.from('institution_members').select('user_id, role, department_id, class_id'),
      supabase.from('departments').select('id, name').order('name'),
      supabase.from('classes').select('id, department_id, year, section').order('year').order('section'),
    ])
    if (p.error) setError(p.error.message)
    setPeople(p.data || [])
    setMembers(m.data || [])
    setDepartments(d.data || [])
    setClasses(c.data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const memberOf = (id) => members.find((x) => x.user_id === id)
  const term = search.trim().toLowerCase()

  const visible = people
    .filter((p) => {
      if (!term) return true
      return (
        (p.full_name || '').toLowerCase().includes(term) ||
        (p.email || '').toLowerCase().includes(term) ||
        (p.roll_number || '').toLowerCase().includes(term) ||
        (p.employee_id || '').toLowerCase().includes(term)
      )
    })
    .filter((p) => {
      const m = memberOf(p.id)
      if (filter === 'all') return true
      if (filter === 'none') return !m
      return m && m.role === filter
    })
    .sort((a, b) => {
      const am = memberOf(a.id) ? 1 : 0
      const bm = memberOf(b.id) ? 1 : 0
      return am - bm
    })

  const waiting = people.filter((p) => !memberOf(p.id)).length

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold">{isMgmt ? 'People and roles' : 'People'}</h1>
      <p className="mt-1 text-sm text-ink-500">
        {isMgmt
          ? 'Assign who is HOD, in-charge, faculty or student. People without a role can only see their dashboard and profile.'
          : 'People in your department or class.'}
      </p>

      {isMgmt && waiting > 0 && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {waiting} {waiting === 1 ? 'person is' : 'people are'} waiting for a role.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email or ID" className="input sm:max-w-xs" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input w-48 py-1.5" aria-label="Filter">
          <option value="all">Everyone</option>
          <option value="none">Waiting for a role</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
        <p className="text-sm text-ink-500">{visible.length} shown</p>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : visible.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="users" title="Nobody to show" text="People appear here when they match the search and filter." />
        </div>
      ) : (
        <div className="card mt-4 divide-y divide-ink-200">
          {visible.map((p) => {
            const m = memberOf(p.id)
            return (
              <PersonRow
                key={p.id + ':' + (m ? m.role + m.department_id + m.class_id : 'none')}
                person={p}
                member={m}
                departments={departments}
                classes={classes}
                canEdit={isMgmt}
                onSaved={load}
                onError={setError}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
