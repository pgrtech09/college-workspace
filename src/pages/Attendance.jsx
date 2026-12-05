import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

function todayLocal() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

const pct = (present, late, total) => (total === 0 ? null : Math.round(((present + late) / total) * 100))

function PercentBadge({ value }) {
  if (value === null) return <span className="text-xs text-ink-400">No classes yet</span>
  const low = value < 75
  return (
    <span
      className={
        'rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
        (low ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700')
      }
    >
      {value}%
    </span>
  )
}

function StudentView() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    supabase.rpc('attendance_summary').then(({ data, error: err }) => {
      if (cancelled) return
      if (err) setError(err.message)
      setRows(data || [])
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const totals = rows.reduce(
    (a, r) => ({ present: a.present + r.present, late: a.late + r.late, total: a.total + r.total }),
    { present: 0, late: 0, total: 0 }
  )
  const overall = pct(totals.present, totals.late, totals.total)

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">My attendance</h1>
      <p className="mt-1 text-sm text-ink-500">Late counts as present. Below 75% is shown in red.</p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="check" title="No attendance yet" text="Your attendance appears here once your teachers mark it." />
        </div>
      ) : (
        <>
          <div className="card mt-6 flex items-center justify-between p-5">
            <p className="font-semibold text-ink-900">Overall</p>
            <PercentBadge value={overall} />
          </div>
          <div className="card mt-4 divide-y divide-ink-200">
            {rows.map((r) => (
              <div key={r.subject_name} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-ink-900">{r.subject_name}</p>
                  <p className="text-sm text-ink-500">
                    Present {r.present} · Late {r.late} · Absent {r.absent} · Total {r.total}
                  </p>
                </div>
                <PercentBadge value={pct(r.present, r.late, r.total)} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function StaffView({ role }) {
  const { user } = useAuth()
  const userId = user ? user.id : null
  const canMark = role === 'faculty' || role === 'incharge'

  const [teachings, setTeachings] = useState([])
  const [tid, setTid] = useState('')
  const [tab, setTab] = useState(canMark ? 'mark' : 'report')
  const [date, setDate] = useState(todayLocal())
  const [roster, setRoster] = useState([])
  const [marks, setMarks] = useState({})
  const [report, setReport] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('teaching_assignments')
      .select('id, faculty_id, subject:subjects(name), faculty:profiles(full_name, email), class:classes(year, section)')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (cancelled) return
        if (err) setError(err.message)
        const list = data || []
        setTeachings(list)
        const mine = canMark ? list.filter((t) => t.faculty_id === userId) : list
        if (mine.length > 0) setTid(mine[0].id)
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [canMark, userId])

  const options = canMark ? teachings.filter((t) => t.faculty_id === userId) : teachings
  const isMine = options.some((t) => t.id === tid) && canMark

  const loadRoster = useCallback(async () => {
    if (!tid) return
    const { data, error: err } = await supabase.rpc('attendance_roster', { tid, d: date })
    if (err) {
      setError(err.message)
      return
    }
    setRoster(data || [])
    const m = {}
    ;(data || []).forEach((r) => {
      m[r.student_id] = r.status || 'present'
    })
    setMarks(m)
  }, [tid, date])

  const loadReport = useCallback(async () => {
    if (!tid) return
    const { data, error: err } = await supabase.rpc('attendance_report', { tid })
    if (err) {
      setError(err.message)
      return
    }
    setReport(data || [])
  }, [tid])

  useEffect(() => {
    setError('')
    setMessage('')
    if (tab === 'mark') loadRoster()
    else loadReport()
  }, [tab, loadRoster, loadReport])

  function setAll(status) {
    const m = {}
    roster.forEach((r) => {
      m[r.student_id] = status
    })
    setMarks(m)
  }

  async function save() {
    setError('')
    setMessage('')
    setBusy(true)
    const records = roster.map((r) => ({ student_id: r.student_id, status: marks[r.student_id] || 'present' }))
    const { error: err } = await supabase.rpc('mark_attendance', { tid, d: date, records })
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    setMessage('Attendance saved. Absent students were notified.')
    loadRoster()
  }

  const label = (t) =>
    (t.subject ? t.subject.name : 'Subject') +
    ' · Year ' + (t.class ? t.class.year + ' ' + t.class.section : '') +
    (canMark ? '' : ' · ' + (t.faculty ? t.faculty.full_name || t.faculty.email : ''))

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Attendance</h1>
      <p className="mt-1 text-sm text-ink-500">
        {canMark ? 'Mark attendance for the classes you teach.' : 'Attendance reports for your scope.'}
      </p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : options.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="check" title="Nothing to show"
            text={canMark ? 'You have no class assignment yet. Your HOD assigns you on the Teaching page.' : 'No teaching assignments in your scope yet.'} />
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <select value={tid} onChange={(e) => setTid(e.target.value)} className="input w-full py-1.5 sm:w-96" aria-label="Choose class">
              {options.map((t) => (
                <option key={t.id} value={t.id}>{label(t)}</option>
              ))}
            </select>
            {canMark && (
              <div className="flex gap-2">
                {['mark', 'report'].map((k) => (
                  <button key={k} type="button" onClick={() => setTab(k)}
                    className={'rounded-full px-4 py-1.5 text-sm font-semibold ' +
                      (tab === k ? 'bg-brand-600 text-white' : 'border border-ink-200 bg-white text-ink-600')}>
                    {k === 'mark' ? 'Mark' : 'Report'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tab === 'mark' && isMine ? (
            <div className="card mt-4 p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <label htmlFor="adate" className="label">Date</label>
                  <input id="adate" type="date" value={date} max={todayLocal()}
                    onChange={(e) => setDate(e.target.value)} className="input" />
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAll('present')} className="btn btn-secondary px-3 py-1.5">All present</button>
                  <button type="button" onClick={() => setAll('absent')} className="btn btn-secondary px-3 py-1.5">All absent</button>
                </div>
              </div>

              {roster.length === 0 ? (
                <p className="mt-4 text-sm text-ink-500">No students are linked to this class yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-ink-200">
                  {roster.map((r) => (
                    <div key={r.student_id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm font-medium text-ink-900">
                        {r.full_name || 'Student'} <span className="text-ink-400">{r.roll_number}</span>
                      </p>
                      <div className="flex gap-1">
                        {[['present', 'Present'], ['late', 'Late'], ['absent', 'Absent']].map(([k, text]) => (
                          <button key={k} type="button"
                            onClick={() => setMarks((m) => ({ ...m, [r.student_id]: k }))}
                            className={'rounded-lg px-3 py-1.5 text-xs font-semibold ' +
                              (marks[r.student_id] === k
                                ? k === 'absent' ? 'bg-red-600 text-white' : k === 'late' ? 'bg-amber-500 text-white' : 'bg-green-600 text-white'
                                : 'border border-ink-200 bg-white text-ink-600')}>
                            {text}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {roster.length > 0 && (
                <button type="button" onClick={save} disabled={busy} className="btn btn-primary mt-4">
                  {busy ? 'Saving...' : 'Save attendance'}
                </button>
              )}
            </div>
          ) : (
            <div className="card mt-4 divide-y divide-ink-200">
              {report.length === 0 ? (
                <p className="p-5 text-sm text-ink-500">No students are linked to this class yet.</p>
              ) : (
                report.map((r) => (
                  <div key={r.roll_number} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-ink-900">
                        {r.full_name || 'Student'} <span className="text-ink-400">{r.roll_number}</span>
                      </p>
                      <p className="text-sm text-ink-500">
                        Present {r.present} · Late {r.late} · Absent {r.absent} · Total {r.total}
                      </p>
                    </div>
                    <PercentBadge value={pct(r.present, r.late, r.total)} />
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Attendance() {
  const { membership, membershipLoading } = useAuth()
  if (membershipLoading) return <p className="text-sm text-ink-500">Loading...</p>
  if (!membership) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Attendance</h1>
        <div className="card mt-6">
          <EmptyState icon="shield" title="Waiting for your role" text="Attendance opens once College Management assigns your role." />
        </div>
      </div>
    )
  }
  return membership.role === 'student' ? <StudentView /> : <StaffView role={membership.role} />
}
