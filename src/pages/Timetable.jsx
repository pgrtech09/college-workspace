import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'

const DAYS = [
  { id: 1, label: 'Monday' },
  { id: 2, label: 'Tuesday' },
  { id: 3, label: 'Wednesday' },
  { id: 4, label: 'Thursday' },
  { id: 5, label: 'Friday' },
  { id: 6, label: 'Saturday' },
]

const hm = (t) => (t ? String(t).slice(0, 5) : '')

export default function Timetable() {
  const { membership } = useAuth()
  const role = membership ? membership.role : ''
  const myDept = membership ? membership.department_id : null
  const isHod = role === 'hod'

  const [slots, setSlots] = useState([])
  const [teachings, setTeachings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [teachingId, setTeachingId] = useState('')
  const [day, setDay] = useState('1')
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('10:00')
  const [room, setRoom] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const s = await supabase.rpc('get_timetable')
    if (s.error) setError(s.error.message)
    setSlots(s.data || [])

    if (isHod) {
      const t = await supabase
        .from('teaching_assignments')
        .select('id, subject:subjects(name, department_id), faculty:profiles(full_name, email), class:classes(year, section, department_id)')
      setTeachings((t.data || []).filter((x) => x.subject && x.subject.department_id === myDept))
    }
    setLoading(false)
  }, [isHod, myDept])

  useEffect(() => {
    load()
  }, [load])

  const classes = []
  slots.forEach((s) => {
    if (!classes.some((c) => c.id === s.class_id)) classes.push({ id: s.class_id, label: s.class_label })
  })
  const shown = slots.filter((s) => classFilter === 'all' || s.class_id === classFilter)

  async function addSlot(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (end <= start) {
      setError('The end time must be after the start time.')
      return
    }
    setBusy(true)
    const { error: err } = await supabase.from('timetable_slots').insert({
      teaching_id: teachingId,
      day_of_week: Number(day),
      start_time: start,
      end_time: end,
      room: room.trim() || null,
    })
    setBusy(false)
    if (err) {
      setError(err.message.includes('row-level security') ? 'Only the HOD of this department can add slots.' : err.message)
      return
    }
    setMessage('Slot added.')
    setRoom('')
    load()
  }

  async function remove(id) {
    if (!window.confirm('Remove this slot?')) return
    setError('')
    setMessage('')
    const { error: err } = await supabase.from('timetable_slots').delete().eq('id', id)
    if (err) setError(err.message)
    load()
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold">Timetable</h1>
      <p className="mt-1 text-sm text-ink-500">
        {isHod && 'Create weekly slots for the teachers you assigned to classes.'}
        {role === 'management' && 'All timetables. Only HODs create slots.'}
        {(role === 'faculty' || role === 'incharge') && 'Your weekly schedule.'}
        {role === 'student' && "Your class's weekly schedule."}
      </p>

      {isHod && (
        <form onSubmit={addSlot} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">Add a slot</h2>
          <div>
            <label htmlFor="tt" className="label">Subject · teacher · class</label>
            <select id="tt" required value={teachingId} onChange={(e) => setTeachingId(e.target.value)} className="input">
              <option value="">Choose...</option>
              {teachings.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.subject.name} · {t.faculty ? t.faculty.full_name || t.faculty.email : 'Faculty'} · Year{' '}
                  {t.class ? t.class.year + ' ' + t.class.section : ''}
                </option>
              ))}
            </select>
            {teachings.length === 0 && (
              <p className="mt-1 text-xs text-amber-700">Assign a teacher to a class on the Teaching page first.</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="ttd" className="label">Day</label>
              <select id="ttd" value={day} onChange={(e) => setDay(e.target.value)} className="input">
                {DAYS.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tts" className="label">Starts</label>
              <input id="tts" type="time" required value={start} onChange={(e) => setStart(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="tte" className="label">Ends</label>
              <input id="tte" type="time" required value={end} onChange={(e) => setEnd(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="ttr" className="label">Room</label>
              <input id="ttr" type="text" maxLength={30} value={room} onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. B-204" className="input" />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Adding...' : 'Add slot'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {classes.length > 1 && (
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}
          className="input mt-6 w-72 py-1.5" aria-label="Filter by class">
          <option value="all">All classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="calendar" title="No timetable yet"
            text={isHod ? 'Add your first slot above.' : 'Your timetable appears here once the HOD creates it.'} />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {DAYS.map((d) => {
            const list = shown.filter((s) => s.day_of_week === d.id)
            if (list.length === 0) return null
            return (
              <div key={d.id} className="card overflow-hidden">
                <p className="border-b border-ink-200 px-5 py-3 text-sm font-semibold text-ink-900">{d.label}</p>
                <div className="divide-y divide-ink-200">
                  {list.map((s) => (
                    <div key={s.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-ink-900">
                          {hm(s.start_time)} to {hm(s.end_time)} · {s.subject_name}
                        </p>
                        <p className="text-sm text-ink-500">
                          {s.faculty_name} · {s.class_label}
                          {s.room ? ' · Room ' + s.room : ''}
                        </p>
                      </div>
                      {isHod && s.department_id === myDept && (
                        <button type="button" onClick={() => remove(s.id)} className="text-sm text-red-600">
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
