import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/ui/EmptyState.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { roleLabel } from '../config/navigation.js'
import { formatDateTime } from '../config/format.js'

const STATUS = {
  pending_incharge: ['Waiting for in-charge', 'bg-amber-50 text-amber-700'],
  pending_hod: ['Waiting for HOD', 'bg-amber-50 text-amber-700'],
  pending_management: ['Waiting for management', 'bg-amber-50 text-amber-700'],
  approved: ['Approved', 'bg-green-50 text-green-700'],
  rejected: ['Rejected', 'bg-red-50 text-red-700'],
  withdrawn: ['Withdrawn', 'bg-ink-100 text-ink-600'],
}

const STAGE = {
  request: 'Request',
  incharge: 'In-charge',
  hod: 'HOD',
  management: 'Management',
}

function todayLocal() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

function RequestCard({ r, isMine, onChanged, onError }) {
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [label, color] = STATUS[r.status] || [r.status, '']
  const pending = r.status.startsWith('pending')

  async function decide(approve) {
    onError('')
    setBusy(true)
    const { error } = await supabase.rpc('decide_leave', { rid: r.id, approve, p_comment: comment })
    setBusy(false)
    if (error) {
      onError(error.message)
      return
    }
    setComment('')
    onChanged()
  }

  async function withdraw() {
    if (!window.confirm('Withdraw this request?')) return
    onError('')
    const { error } = await supabase.rpc('withdraw_leave', { rid: r.id })
    if (error) {
      onError(error.message)
      return
    }
    onChanged()
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">
            {isMine ? 'My ' : ''}
            {r.kind === 'leave' ? 'Leave' : 'Permission'} · {r.from_date} to {r.to_date}
          </p>
          {!isMine && (
            <p className="text-sm text-ink-500">
              {r.requester_name} ({roleLabel(r.requester_role)}) {r.class_label ? '· ' + r.class_label : ''}
            </p>
          )}
        </div>
        <span className={'rounded-full px-3 py-1 text-xs font-semibold ' + color}>{label}</span>
      </div>

      <p className="mt-3 whitespace-pre-line text-sm text-ink-600">{r.reason}</p>

      <button type="button" onClick={() => setShow(!show)} className="mt-2 text-xs font-semibold text-brand-600">
        {show ? 'Hide history' : 'Show history'}
      </button>
      {show && (
        <ul className="mt-2 space-y-1 border-l-2 border-ink-200 pl-3">
          {r.steps.map((s, i) => (
            <li key={i} className="text-xs text-ink-600">
              <strong>{STAGE[s.stage] || s.stage}</strong> · {s.decision} by {s.by || 'someone'} ·{' '}
              {formatDateTime(s.at)}
              {s.comment ? ' · "' + s.comment + '"' : ''}
            </li>
          ))}
        </ul>
      )}

      {r.can_decide && (
        <div className="mt-4 space-y-2 border-t border-ink-200 pt-4">
          <input type="text" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="Comment (required to reject)" className="input" />
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => decide(true)} className="btn btn-primary px-3 py-1.5">
              {r.status === 'pending_incharge' ? 'Verify' : 'Approve'}
            </button>
            <button type="button" disabled={busy} onClick={() => decide(false)} className="btn btn-secondary px-3 py-1.5">
              Reject
            </button>
          </div>
        </div>
      )}

      {isMine && pending && (
        <button type="button" onClick={withdraw} className="mt-3 text-sm text-red-600">
          Withdraw
        </button>
      )}
    </div>
  )
}

export default function Leave() {
  const { user, membership, membershipLoading } = useAuth()
  const role = membership ? membership.role : ''
  const userId = user ? user.id : null
  const canRequest = Boolean(role) && role !== 'management'

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [kind, setKind] = useState('leave')
  const [from, setFrom] = useState(todayLocal())
  const [to, setTo] = useState(todayLocal())
  const [reason, setReason] = useState('')

  const load = useCallback(async () => {
    if (!role) return
    const { data, error: err } = await supabase.rpc('list_leaves')
    if (err) setError(err.message)
    setRows(data || [])
    setLoading(false)
  }, [role])

  useEffect(() => {
    load()
  }, [load])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error: err } = await supabase.rpc('submit_leave', {
      p_kind: kind,
      p_from: from,
      p_to: to,
      p_reason: reason,
    })
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    setReason('')
    setMessage('Request sent. Your approver has been notified.')
    load()
  }

  if (membershipLoading) return <p className="text-sm text-ink-500">Loading...</p>
  if (!membership) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Leave and approvals</h1>
        <div className="card mt-6">
          <EmptyState icon="shield" title="Waiting for your role" text="This opens once College Management assigns your role." />
        </div>
      </div>
    )
  }

  const waiting = rows.filter((r) => r.can_decide)
  const mine = rows.filter((r) => r.requester_id === userId)
  const others = rows.filter((r) => !r.can_decide && r.requester_id !== userId)

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Leave and approvals</h1>
      <p className="mt-1 text-sm text-ink-500">
        {role === 'student' && 'Your in-charge verifies, then your HOD approves.'}
        {(role === 'faculty' || role === 'incharge') && 'Your HOD approves your requests. You can also see requests waiting for you.'}
        {role === 'hod' && 'Management approves your requests. You approve your department.'}
        {role === 'management' && 'You approve HOD requests and can see every request.'}
      </p>

      {canRequest && (
        <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
          <h2 className="font-semibold">New request</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="lk" className="label">Type</label>
              <select id="lk" value={kind} onChange={(e) => setKind(e.target.value)} className="input">
                <option value="leave">Leave</option>
                <option value="permission">Permission</option>
              </select>
            </div>
            <div>
              <label htmlFor="lf" className="label">From</label>
              <input id="lf" type="date" required value={from}
                onChange={(e) => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value) }}
                className="input" />
            </div>
            <div>
              <label htmlFor="lt" className="label">To</label>
              <input id="lt" type="date" required min={from} value={to}
                onChange={(e) => setTo(e.target.value)} className="input" />
            </div>
          </div>
          <div>
            <label htmlFor="lr" className="label">Reason</label>
            <textarea id="lr" required rows={3} minLength={3} maxLength={1000} value={reason}
              onChange={(e) => setReason(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Sending...' : 'Send request'}
          </button>
        </form>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-ink-500">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="inbox" title="No requests" text="Requests appear here." />
        </div>
      ) : (
        <>
          {waiting.length > 0 && (
            <>
              <h2 className="mt-8 font-semibold">Waiting for your decision ({waiting.length})</h2>
              <div className="mt-3 space-y-4">
                {waiting.map((r) => (
                  <RequestCard key={r.id + r.status} r={r} isMine={false} onChanged={load} onError={setError} />
                ))}
              </div>
            </>
          )}
          {mine.length > 0 && (
            <>
              <h2 className="mt-8 font-semibold">My requests</h2>
              <div className="mt-3 space-y-4">
                {mine.map((r) => (
                  <RequestCard key={r.id + r.status} r={r} isMine onChanged={load} onError={setError} />
                ))}
              </div>
            </>
          )}
          {others.length > 0 && (
            <>
              <h2 className="mt-8 font-semibold">In your scope</h2>
              <div className="mt-3 space-y-4">
                {others.map((r) => (
                  <RequestCard key={r.id + r.status} r={r} isMine={false} onChanged={load} onError={setError} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
