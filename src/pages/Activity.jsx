import { useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { formatDateTime } from '../config/format.js'

const ENTITY = {
  institutions: 'College',
  departments: 'Department',
  classes: 'Class',
  subjects: 'Subject',
  institution_members: 'Role',
}

function summary(log) {
  const d = log.details || {}
  const row = d.new || d.old || {}
  let text = row.name || ''
  if (log.entity === 'classes') text = 'Year ' + row.year + ' Section ' + row.section
  if (log.entity === 'institution_members') {
    text = row.role || ''
    if (d.old && d.new && d.old.role !== d.new.role) text = d.old.role + ' to ' + d.new.role
  }
  return text
}

export default function Activity() {
  const { membership } = useAuth()
  const isMgmt = Boolean(membership && membership.role === 'management')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isMgmt) {
      setLoading(false)
      return
    }
    let cancelled = false
    supabase
      .from('activity_logs')
      .select('*, actor:profiles(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data, error: err }) => {
        if (cancelled) return
        if (err) setError(err.message)
        setLogs(data || [])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isMgmt])

  if (!isMgmt) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Activity log</h1>
        <div className="card mt-6">
          <EmptyState icon="lock" title="College Management only" text="Only College Management can see the activity log." />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Activity log</h1>
      <p className="mt-1 text-sm text-ink-500">The latest 100 changes. This history is written automatically and cannot be edited.</p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : logs.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="chart" title="No activity yet" text="Changes will be listed here." />
        </div>
      ) : (
        <div className="card mt-6 divide-y divide-ink-200">
          {logs.map((l) => (
            <div key={l.id} className="px-4 py-3">
              <p className="text-sm text-ink-900">
                <span className="font-semibold capitalize">{l.action}</span> · {ENTITY[l.entity] || l.entity}
                {summary(l) && <span className="text-ink-600">: {summary(l)}</span>}
              </p>
              <p className="text-xs text-ink-500">
                {l.actor ? l.actor.full_name || l.actor.email : 'System'} · {formatDateTime(l.created_at)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
