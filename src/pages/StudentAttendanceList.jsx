import { useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'

const pct = (present, late, total) => (total === 0 ? null : Math.round(((present + late) / total) * 100))

function Badge({ value }) {
  if (value === null) return <span className="text-xs text-ink-400">No classes yet</span>
  return (
    <span
      className={
        'rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
        (value < 75 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700')
      }
    >
      {value}%
    </span>
  )
}

export default function StudentAttendanceList({ role, membership }) {
  const isMgmt = role === 'management'
  const isHod = role === 'hod'
  const isIncharge = role === 'incharge'

  const [depts, setDepts] = useState([])
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [dept, setDept] = useState(isHod ? membership.department_id || '' : '')
  const [year, setYear] = useState('')
  const [sem, setSem] = useState('')
  const [classId, setClassId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [search, setSearch] = useState('')
  const [lowOnly, setLowOnly] = useState(false)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.from('departments').select('id, name').order('name').then(({ data }) => setDepts(data || []))
    supabase
      .from('classes')
      .select('id, department_id, year, section')
      .order('year')
      .order('section')
      .then(({ data }) => setClasses(data || []))
  }, [])

  const subjectDept = isMgmt ? dept : membership.department_id || ''
  useEffect(() => {
    if (!subjectDept) {
      setSubjects([])
      return
    }
    supabase
      .from('subjects')
      .select('id, name')
      .eq('department_id', subjectDept)
      .order('name')
      .then(({ data }) => setSubjects(data || []))
  }, [subjectDept])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    supabase
      .rpc('attendance_students', {
        p_dept: dept || null,
        p_year: year ? Number(year) : null,
        p_sem: sem ? Number(sem) : null,
        p_class: isIncharge ? null : classId || null,
        p_subject: subjectId || null,
      })
      .then(({ data, error: err }) => {
        if (cancelled) return
        setError(err ? err.message : '')
        setRows(data || [])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [dept, year, sem, classId, subjectId, isIncharge])

  const sectionOptions = classes.filter(
    (c) => (!dept || c.department_id === dept) && (!year || c.year === Number(year))
  )

  const term = search.trim().toLowerCase()
  const shown = rows.filter((r) => {
    if (term && !((r.full_name || '').toLowerCase().includes(term) || (r.roll_number || '').toLowerCase().includes(term)))
      return false
    if (lowOnly) {
      const v = pct(r.present, r.late, r.total)
      if (v === null || v >= 75) return false
    }
    return true
  })

  const sum = shown.reduce(
    (a, r) => ({ present: a.present + r.present, late: a.late + r.late, total: a.total + r.total }),
    { present: 0, late: 0, total: 0 }
  )

  return (
    <div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {isMgmt && (
          <select value={dept} onChange={(e) => { setDept(e.target.value); setClassId(''); setSubjectId('') }}
            className="input w-52 py-1.5" aria-label="Department">
            <option value="">All departments</option>
            {depts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        )}
        {!isIncharge && (
          <>
            <select value={year} onChange={(e) => { setYear(e.target.value); setClassId('') }}
              className="input w-32 py-1.5" aria-label="Year">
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
            <select value={classId} onChange={(e) => setClassId(e.target.value)} className="input w-36 py-1.5" aria-label="Section">
              <option value="">All sections</option>
              {sectionOptions.map((c) => (
                <option key={c.id} value={c.id}>Y{c.year} · {c.section}</option>
              ))}
            </select>
          </>
        )}
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}
          disabled={subjects.length === 0} className="input w-52 py-1.5" aria-label="Subject">
          <option value="">Overall (all subjects)</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or roll number" className="input sm:max-w-xs" />
        <label className="flex items-center gap-2 text-sm text-ink-600">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Below 75% only
        </label>
      </div>

      {isMgmt && !dept && (
        <p className="mt-3 text-xs text-ink-500">Choose a department to filter by subject.</p>
      )}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="check" title="No students to show"
            text="Change the filters, or link students to classes on People and Roles." />
        </div>
      ) : (
        <>
          <div className="card mt-4 flex items-center justify-between p-5">
            <p className="font-semibold text-ink-900">{shown.length} students · overall</p>
            <Badge value={pct(sum.present, sum.late, sum.total)} />
          </div>

          <div className="card mt-4 divide-y divide-ink-200">
            {shown.map((r) => (
              <div key={r.student_id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-ink-900">
                    {r.full_name || 'Student'} <span className="text-ink-400">{r.roll_number}</span>
                  </p>
                  <p className="text-sm text-ink-500">
                    {r.class_label}
                    {r.semester ? ' · Sem ' + r.semester : ''} · Present {r.present} · Late {r.late} · Absent {r.absent}
                  </p>
                </div>
                <Badge value={pct(r.present, r.late, r.total)} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
