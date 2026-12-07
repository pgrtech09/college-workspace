import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import StudentAttendanceList from './StudentAttendanceList.jsx'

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

function Counts({ r }) {
  return (
    <span className="text-sm text-ink-500">
      Present {r.present} · Late {r.late} · Absent {r.absent} · Total {r.total}
    </span>
  )
}

/* ---------------- Student ---------------- */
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
            <PercentBadge value={pct(totals.present, totals.late, totals.total)} />
          </div>
          <div className="card mt-4 divide-y divide-ink-200">
            {rows.map((r) => (
              <div key={r.subject_name} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-ink-900">{r.subject_name}</p>
                  <Counts r={r} />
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

/* ---------------- Teacher: mark and report on own classes ---------------- */
function TeacherView() {
  const { user } = useAuth()
  const userId = user ? user.id : null

  const [options, setOptions] = useState([])
  const [tid, setTid] = useState('')
  const [tab, setTab] = useState('mark')
  const [date, setDate] = useState(todayLocal())
  const [roster, setRoster] = useState([])
  const [marks, setMarks] = useState({})
  const [report, setReport] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('teaching_assignments')
      .select('id, subject:subjects(name), class:classes(year, section)')
      .eq('faculty_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (cancelled) return
        if (err) setError(err.message)
        const list = data || []
        setOptions(list)
        if (list.length > 0) setTid(list[0].id)
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId])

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
    (t.subject ? t.subject.name : 'Subject') + ' · Year ' + (t.class ? t.class.year + ' ' + t.class.section : '')

  return (
    <div>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : options.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="check" title="No class to mark"
            text="You teach no class yet. Your HOD adds you as a teacher on Subjects, then assigns your class on Teaching." />
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <select value={tid} onChange={(e) => setTid(e.target.value)} className="input w-full py-1.5 sm:w-96" aria-label="Choose class">
              {options.map((t) => (
                <option key={t.id} value={t.id}>{label(t)}</option>
              ))}
            </select>
            <div className="flex gap-2">
              {['mark', 'report'].map((k) => (
                <button key={k} type="button" onClick={() => setTab(k)}
                  className={'rounded-full px-4 py-1.5 text-sm font-semibold ' +
                    (tab === k ? 'bg-brand-600 text-white' : 'border border-ink-200 bg-white text-ink-600')}>
                  {k === 'mark' ? 'Mark' : 'Report'}
                </button>
              ))}
            </div>
          </div>

          {tab === 'mark' ? (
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
                      <Counts r={r} />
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

/* ---------------- In-charge, HOD, Management: class overview with filters ---------------- */
function Overview({ role, membership }) {
  const isMgmt = role === 'management'
  const isHod = role === 'hod'
  const isIncharge = role === 'incharge'

  const [depts, setDepts] = useState([])
  const [dept, setDept] = useState(isHod && membership.department_id ? membership.department_id : '')
  const [year, setYear] = useState('')
  const [sem, setSem] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [openClass, setOpenClass] = useState(isIncharge ? membership.class_id : null)
  const [subjects, setSubjects] = useState([])
  const [students, setStudents] = useState([])
  const [subjectFilter, setSubjectFilter] = useState('')

  useEffect(() => {
    if (!isMgmt) return
    supabase.from('departments').select('id, name').order('name').then(({ data }) => setDepts(data || []))
  }, [isMgmt])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    supabase
      .rpc('attendance_overview', {
        p_dept: dept || null,
        p_year: year ? Number(year) : null,
        p_sem: sem ? Number(sem) : null,
      })
      .then(({ data, error: err }) => {
        if (cancelled) return
        if (err) setError(err.message)
        else setError('')
        setRows(data || [])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [dept, year, sem])

  useEffect(() => {
    if (!openClass || isMgmt) return
    let cancelled = false
    Promise.all([
      supabase.rpc('attendance_class_subjects', { cid: openClass }),
      supabase.rpc('attendance_class_students', { cid: openClass, sid: subjectFilter || null }),
    ]).then(([s, st]) => {
      if (cancelled) return
      if (s.error) setError(s.error.message)
      setSubjects(s.data || [])
      setStudents(st.data || [])
    })
    return () => {
      cancelled = true
    }
  }, [openClass, subjectFilter, isMgmt])

  const sum = rows.reduce(
    (a, r) => ({ present: a.present + r.present, late: a.late + r.late, total: a.total + r.total }),
    { present: 0, late: 0, total: 0 }
  )
  const subjectOptions = []
  subjects.forEach((s) => {
    if (!subjectOptions.some((x) => x.id === s.subject_id)) subjectOptions.push({ id: s.subject_id, name: s.subject_name })
  })
  const openRow = rows.find((r) => r.class_id === openClass)

  return (
    <div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {isMgmt && (
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="input w-52 py-1.5" aria-label="Department">
            <option value="">All departments</option>
            {depts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        )}
        {!isIncharge && (
          <>
            <select value={year} onChange={(e) => setYear(e.target.value)} className="input w-36 py-1.5" aria-label="Year">
              <option value="">All years</option>
              {[1, 2, 3, 4].map((y) => (
                <option key={y} value={y}>Year {y}</option>
              ))}
            </select>
            <select value={sem} onChange={(e) => setSem(e.target.value)} className="input w-40 py-1.5" aria-label="Semester">
              <option value="">All semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </>
        )}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="check" title="No classes to show" text="Change the filters, or create classes and assign teachers first." />
        </div>
      ) : (
        <>
          <div className="card mt-4 flex items-center justify-between p-5">
            <p className="font-semibold text-ink-900">Overall (filtered)</p>
            <PercentBadge value={pct(sum.present, sum.late, sum.total)} />
          </div>

          <div className="card mt-4 divide-y divide-ink-200">
            {rows.map((r) => (
              <div key={r.class_id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-ink-900">
                    {r.department_name} · Year {r.year} · Section {r.section}
                  </p>
                  <p className="text-sm text-ink-500">
                    {r.students} students · <Counts r={r} />
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <PercentBadge value={pct(r.present, r.late, r.total)} />
                  {!isMgmt && !isIncharge && (
                    <button type="button" onClick={() => { setSubjectFilter(''); setOpenClass(openClass === r.class_id ? null : r.class_id) }}
                      className="btn btn-secondary px-3 py-1.5">
                      {openClass === r.class_id ? 'Hide details' : 'View details'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!isMgmt && openClass && (
        <div className="mt-6">
          <h2 className="font-semibold">
            {openRow ? openRow.department_name + ' · Year ' + openRow.year + ' · Section ' + openRow.section : 'Class'}
          </h2>

          <h3 className="mt-4 text-sm font-semibold text-ink-700">Subject-wise</h3>
          <div className="card mt-2 divide-y divide-ink-200">
            {subjects.length === 0 ? (
              <p className="p-4 text-sm text-ink-500">No subject is assigned to this class yet.</p>
            ) : (
              subjects.map((s, i) => (
                <div key={s.subject_id + i} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-ink-900">{s.subject_name} <span className="text-ink-400">· {s.faculty_name}</span></p>
                    <Counts r={s} />
                  </div>
                  <PercentBadge value={pct(s.present, s.late, s.total)} />
                </div>
              ))
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-ink-700">Students</h3>
            <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}
              className="input w-60 py-1.5" aria-label="Subject filter">
              <option value="">Overall (all subjects)</option>
              {subjectOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="card mt-2 divide-y divide-ink-200">
            {students.length === 0 ? (
              <p className="p-4 text-sm text-ink-500">No students are linked to this class yet.</p>
            ) : (
              students.map((s) => (
                <div key={s.roll_number} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-ink-900">
                      {s.full_name || 'Student'} <span className="text-ink-400">{s.roll_number}</span>
                    </p>
                    <Counts r={s} />
                  </div>
                  <PercentBadge value={pct(s.present, s.late, s.total)} />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------------- Page ---------------- */
export default function Attendance() {
  const { membership, membershipLoading } = useAuth()
  const [inchargeTab, setInchargeTab] = useState('mark')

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

  const role = membership.role
  if (role === 'student') return <StudentView />

  const intro = {
    faculty: 'Mark attendance for the classes you teach.',
    incharge: 'Mark attendance for subjects you teach, and monitor your whole class.',
    hod: 'Attendance in your department. Filter by year and semester, then open a section for details.',
    management: 'Overall attendance across the college. Filter by department, year and semester.',
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Attendance</h1>
      <p className="mt-1 text-sm text-ink-500">{intro[role]}</p>

      {role === 'incharge' && (
        <div className="mt-4 flex gap-2">
          {[['mark', 'Mark (my subjects)'], ['class', 'My class']].map(([k, text]) => (
            <button key={k} type="button" onClick={() => setInchargeTab(k)}
              className={'rounded-full px-4 py-1.5 text-sm font-semibold ' +
                (inchargeTab === k ? 'bg-brand-600 text-white' : 'border border-ink-200 bg-white text-ink-600')}>
              {text}
            </button>
          ))}
        </div>
      )}

      {role === 'faculty' && <TeacherView />}
      {role === 'incharge' && (inchargeTab === 'mark' ? <TeacherView /> : <StudentAttendanceList role={role} membership={membership} />)}
      {(role === 'hod' || role === 'management') && <StudentAttendanceList role={role} membership={membership} />}
    </div>
  )
}
