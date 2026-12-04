import { useState } from 'react'
import Icon from './Icon.jsx'

const PREVIEWS = [
  {
    id: 'student',
    tab: 'Student',
    title: 'Student dashboard',
    menu: ['Dashboard', 'Attendance', 'Assignments', 'Study Materials', 'Results'],
    stats: [
      { label: 'Attendance', value: '92%', icon: 'check' },
      { label: 'Pending assignments', value: '3', icon: 'tasks' },
      { label: 'Upcoming exams', value: '2', icon: 'chart' },
      { label: 'New updates', value: '5', icon: 'bell' },
    ],
    listTitle: 'Your pending assignments',
    rows: [
      { name: 'Data Structures: Unit 2 problems', meta: 'Due Fri' },
      { name: 'DBMS: Lab record', meta: 'Due Mon' },
      { name: 'Mathematics: Assignment 4', meta: 'Due Wed' },
    ],
    caption: 'Students see what is due, how they are doing and what is new.',
  },
  {
    id: 'faculty',
    tab: 'Faculty',
    title: 'Faculty dashboard',
    menu: ['Dashboard', 'My Classes', 'Attendance', 'Assignments', 'Submissions'],
    stats: [
      { label: 'My classes', value: '4', icon: 'building' },
      { label: 'Active assignments', value: '6', icon: 'tasks' },
      { label: 'To evaluate', value: '18', icon: 'inbox' },
      { label: "Today's lectures", value: '3', icon: 'calendar' },
    ],
    listTitle: 'Submissions to evaluate',
    rows: [
      { name: 'CSE-A: Unit 2 problems', meta: '11 waiting' },
      { name: 'CSE-B: Unit 2 problems', meta: '7 waiting' },
      { name: 'CSE-A: Lab record', meta: 'All graded' },
    ],
    caption: 'Faculty create work, mark attendance and grade in one place.',
  },
  {
    id: 'incharge',
    tab: 'In-charge',
    title: 'Class In-charge dashboard',
    menu: ['Dashboard', 'My Class', 'Students', 'Attendance', 'Requests'],
    stats: [
      { label: 'Students in class', value: '62', icon: 'users' },
      { label: 'Attendance today', value: '94%', icon: 'check' },
      { label: 'Requests to verify', value: '4', icon: 'inbox' },
      { label: 'Assignment completion', value: '78%', icon: 'chart' },
    ],
    listTitle: 'Requests waiting for you',
    rows: [
      { name: 'Leave request: 2 days', meta: 'Needs verification' },
      { name: 'Permission: Technical fest', meta: 'Needs verification' },
      { name: 'Leave request: 1 day', meta: 'Verified' },
    ],
    caption: 'In-charges watch their class and send verified requests upward.',
  },
  {
    id: 'hod',
    tab: 'HOD',
    title: 'HOD dashboard',
    menu: ['Dashboard', 'Classes', 'Faculty', 'Approvals', 'Reports'],
    stats: [
      { label: 'Faculty', value: '14', icon: 'users' },
      { label: 'Classes', value: '8', icon: 'building' },
      { label: 'Pending approvals', value: '5', icon: 'shield' },
      { label: 'Department attendance', value: '89%', icon: 'chart' },
    ],
    listTitle: 'Approvals waiting for you',
    rows: [
      { name: 'Faculty leave request', meta: 'Awaiting HOD' },
      { name: 'Class report: Year 2', meta: 'To review' },
      { name: 'Circular from management', meta: 'Forward to faculty' },
    ],
    caption: 'HODs approve requests, review reports and forward circulars.',
  },
  {
    id: 'management',
    tab: 'Management',
    title: 'College Management dashboard',
    menu: ['Dashboard', 'Departments', 'People', 'Calendar', 'Circulars'],
    stats: [
      { label: 'Departments', value: '6', icon: 'building' },
      { label: 'Staff', value: '120', icon: 'briefcase' },
      { label: 'Students', value: '1,800', icon: 'users' },
      { label: 'Pending approvals', value: '9', icon: 'shield' },
    ],
    listTitle: 'Department reports',
    rows: [
      { name: 'Computer Science: monthly report', meta: 'New' },
      { name: 'Mechanical: monthly report', meta: 'New' },
      { name: 'Electronics: monthly report', meta: 'Reviewed' },
    ],
    caption: 'Management sees the whole institution and publishes circulars.',
  },
]

export default function DashboardPreview() {
  const [active, setActive] = useState('student')
  const view = PREVIEWS.find((p) => p.id === active) || PREVIEWS[0]

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Choose a role">
        {PREVIEWS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={active === p.id}
            onClick={() => setActive(p.id)}
            className={
              'rounded-full px-4 py-2 text-sm font-semibold transition ' +
              (active === p.id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-ink-200 bg-white text-ink-600 hover:bg-ink-50')
            }
          >
            {p.tab}
          </button>
        ))}
      </div>

      <div className="card mx-auto mt-8 max-w-4xl overflow-hidden">
        <div className="flex items-center gap-2 border-b border-ink-200 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <span className="ml-3 truncate text-xs font-medium text-ink-500">{view.title}</span>
          <span className="ml-auto rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-700">
            Sample data
          </span>
        </div>

        <div className="flex">
          <div className="hidden w-44 shrink-0 bg-ink-900 p-3 sm:block">
            {view.menu.map((m, i) => (
              <div
                key={m}
                className={
                  'mb-1 rounded-md px-3 py-2 text-xs font-medium ' +
                  (i === 0 ? 'bg-brand-600 text-white' : 'text-ink-300')
                }
              >
                {m}
              </div>
            ))}
          </div>

          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {view.stats.map((s) => (
                <div key={s.label} className="rounded-lg border border-ink-200 p-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon name={s.icon} className="h-4 w-4" />
                  </span>
                  <p className="mt-2 text-xl font-bold text-ink-900">{s.value}</p>
                  <p className="text-xs text-ink-500">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-ink-200">
              <p className="border-b border-ink-200 px-4 py-2.5 text-sm font-semibold text-ink-900">
                {view.listTitle}
              </p>
              <div className="divide-y divide-ink-200">
                {view.rows.map((r) => (
                  <div key={r.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <p className="truncate text-sm text-ink-700">{r.name}</p>
                    <span className="shrink-0 text-xs text-ink-500">{r.meta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-ink-500">{view.caption}</p>
    </div>
  )
}
