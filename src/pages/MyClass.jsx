import { useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

export default function MyClass() {
  const { profile } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase.rpc('my_classmates')
      if (cancelled) return
      if (err) setError(err.message)
      else setRows(data || [])
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const p = profile || {}
  const term = search.trim().toLowerCase()
  const visible = rows.filter(
    (r) =>
      !term ||
      (r.full_name || '').toLowerCase().includes(term) ||
      (r.roll_number || '').toLowerCase().includes(term)
  )

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">My class</h1>
      <p className="mt-1 text-sm text-ink-500">
        {[p.department, p.year_of_study ? 'Year ' + p.year_of_study : '', p.section ? 'Section ' + p.section : '']
          .filter(Boolean)
          .join(' · ') || 'Your class details are not set.'}
      </p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="card mt-6">
          <EmptyState
            icon="users"
            title="No classmates found"
            text="Students with the same department, year and section will appear here."
          />
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or roll number"
              className="input sm:max-w-xs"
            />
            <p className="text-sm text-ink-500">{rows.length} students</p>
          </div>

          <div className="card mt-4 divide-y divide-ink-200">
            {visible.map((r) => (
              <div key={r.roll_number} className="flex items-center justify-between gap-3 px-4 py-3">
                <p className="truncate text-sm font-medium text-ink-900">
                  {r.full_name || 'Student'}
                  {r.is_me && <span className="ml-2 text-xs text-ink-400">(you)</span>}
                </p>
                <span className="shrink-0 rounded bg-ink-100 px-2 py-0.5 text-xs font-semibold text-ink-600">
                  {r.roll_number}
                </span>
              </div>
            ))}
            {visible.length === 0 && <p className="px-4 py-6 text-sm text-ink-500">No match.</p>}
          </div>
        </>
      )}
    </div>
  )
}
