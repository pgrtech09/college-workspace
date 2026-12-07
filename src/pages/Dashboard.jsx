import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { DASHBOARDS } from '../config/dashboards.js'
import { roleLabel } from '../config/navigation.js'
import { formatDateTime } from '../config/format.js'

function Row({ left, right }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3">
      <p className="truncate text-sm font-medium text-ink-900">{left}</p>
      {right && <span className="shrink-0 text-xs text-ink-500">{right}</span>}
    </div>
  )
}

export default function Dashboard() {
  const { user, profile, membership, membershipLoading } = useAuth()
  const [stats, setStats] = useState(null)
  const [rows, setRows] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const role = membership ? membership.role : null
  const deptId = membership ? membership.department_id : null
  const classId = membership ? membership.class_id : null
  const userId = user ? user.id : null

  useEffect(() => {
    if (!role || !userId) {
      setLoading(false)
      return
    }
    let cancelled = false

    async function load() {
      const s = await supabase.rpc('dashboard_stats')
      const h = await supabase.rpc('attendance_headline')
      const n = await supabase
        .from('notifications')
        .select('id, title, body, created_at, read_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5)

      let list = []
      if (role === 'management') {
        const r = await supabase
          .from('activity_logs')
          .select('id, action, entity, created_at, actor:profiles(full_name, email)')
          .order('created_at', { ascending: false })
          .limit(6)
        list = (r.data || []).map((x) => ({
          id: x.id,
          left: x.action + ' · ' + x.entity.replace('institution_members', 'role'),
          right: (x.actor ? x.actor.full_name || x.actor.email : 'System') + ' · ' + formatDateTime(x.created_at),
        }))
      } else if (role === 'hod' && deptId) {
        const [c, m] = await Promise.all([
          supabase.from('classes').select('id, year, section').eq('department_id', deptId).order('year').order('section'),
          supabase.from('institution_members').select('class_id, profiles(full_name)').eq('role', 'incharge'),
        ])
        const who = {}
        ;(m.data || []).forEach((x) => {
          if (x.class_id) who[x.class_id] = x.profiles ? x.profiles.full_name : ''
        })
        list = (c.data || []).map((x) => ({
          id: x.id,
          left: 'Year ' + x.year + ' · Section ' + x.section,
          right: 'In-charge: ' + (who[x.id] || 'Not assigned'),
        }))
      } else if (role === 'incharge' && classId) {
        const r = await supabase
          .from('institution_members')
          .select('user_id, profiles(full_name, roll_number)')
          .eq('class_id', classId)
          .eq('role', 'student')
        list = (r.data || []).map((x) => ({
          id: x.user_id,
          left: x.profiles && x.profiles.full_name ? x.profiles.full_name : 'Student',
          right: x.profiles ? x.profiles.roll_number : '',
        }))
      } else if (role === 'faculty') {
        const r = await supabase
          .from('subject_faculty')
          .select('subject_id, subjects(name, code)')
          .eq('faculty_id', userId)
        list = (r.data || []).map((x) => ({
          id: x.subject_id,
          left: x.subjects ? x.subjects.name : 'Subject',
          right: x.subjects ? x.subjects.code : '',
        }))
      } else if (role === 'student' && classId) {
        const c = await supabase.from('classes').select('department_id').eq('id', classId).maybeSingle()
        if (c.data) {
          const r = await supabase
            .from('subjects')
            .select('id, name, code')
            .eq('department_id', c.data.department_id)
            .order('name')
          list = (r.data || []).map((x) => ({ id: x.id, left: x.name, right: x.code }))
        }
      }

      if (cancelled) return
      if (s.error) setError(s.error.message)
      setStats({ ...(s.data || {}), att_pct: h.data })
      setAlerts(n.data || [])
      setRows(list)
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [role, deptId, classId, userId])

  if (membershipLoading) {
    return <p className="text-sm text-ink-500">Loading...</p>
  }

  if (!membership) {
    const requested = profile && profile.role_type ? roleLabel(profile.role_type) : ''
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Welcome to PGR WorkSphere</h1>
        <div className="card mt-6">
          <EmptyState
            icon="shield"
            title="Waiting for your role"
            text={
              'College Management has not assigned your role yet.' +
              (requested ? ' You asked to join as: ' + requested + '.' : '') +
              ' You will get a notification when it is done.'
            }
          />
        </div>
      </div>
    )
  }

  const config = DASHBOARDS[role] || DASHBOARDS.student
  const firstName = profile && profile.full_name ? profile.full_name.split(' ')[0] : ''
  const waiting = stats && stats.waiting ? stats.waiting : 0

  function value(stat) {
    if (!stat.key) return 'Soon'
    if (stat.key === 'att_pct') {
    return stats && stats.att_pct !== null && stats.att_pct !== undefined ? stats.att_pct + '%' : 'No data'
    }
    if (!stats || stats[stat.key] === undefined) return '0'
    return String(stats[stat.key])
  }

  return (
    <div className="mx-auto max-w-6xl">
      {firstName && <p className="text-sm text-ink-500">Hello, {firstName}</p>}
      <h1 className="text-2xl font-bold">{roleLabel(role)} dashboard</h1>
      <p className="mt-1 text-sm text-ink-500">{config.tagline}</p>

      {role === 'management' && waiting > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span>
            {waiting} {waiting === 1 ? 'person is' : 'people are'} waiting for a role.
          </span>
          <Link to="/app/people" className="font-semibold underline">Assign roles</Link>
        </div>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {config.stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={loading ? '...' : value(s)} icon={s.icon} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="border-b border-ink-200 px-5 py-4">
            <h2 className="font-semibold">{config.main.title}</h2>
          </div>
          {loading ? (
            <p className="px-5 py-6 text-sm text-ink-500">Loading...</p>
          ) : rows.length === 0 ? (
            <EmptyState icon={config.main.icon} title="Nothing here yet" text={config.main.empty} />
          ) : (
            <div className="divide-y divide-ink-200">
              {rows.map((r) => (
                <Row key={r.id} left={r.left} right={r.right} />
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="border-b border-ink-200 px-5 py-4">
            <h2 className="font-semibold">Latest notifications</h2>
          </div>
          {alerts.length === 0 ? (
            <EmptyState icon="bell" title="No notifications" text="New alerts will show here." />
          ) : (
            <div className="divide-y divide-ink-200">
              {alerts.map((a) => (
                <div key={a.id} className="px-5 py-3">
                  <p className="flex items-center gap-2 text-sm font-medium text-ink-900">
                    {!a.read_at && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
                    {a.title}
                  </p>
                  {a.body && <p className="text-sm text-ink-600">{a.body}</p>}
                  <p className="text-xs text-ink-400">{formatDateTime(a.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
