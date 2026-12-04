import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon.jsx'
import DashboardPreview from '../components/ui/DashboardPreview.jsx'

const ROLES = [
  {
    icon: 'book',
    name: 'Student',
    text: 'Know what is due and what you scored.',
    points: ['Assignments for your class', 'Attendance and timetable', 'Results and updates'],
  },
  {
    icon: 'graduation',
    name: 'Faculty',
    text: 'Teach, assign and grade.',
    points: ['Create assignments', 'Share study materials', 'Mark attendance'],
  },
  {
    icon: 'users',
    name: 'Class In-charge',
    text: 'Look after a class and its students.',
    points: ['Monitor attendance', 'Verify requests', 'Report to the HOD'],
  },
  {
    icon: 'briefcase',
    name: 'Head of Department',
    text: 'Lead a department with a clear view.',
    points: ['Approve requests', 'Review academic reports', 'Department announcements'],
  },
  {
    icon: 'building',
    name: 'College Management',
    text: 'The whole institution at a glance.',
    points: ['Publish circulars', 'Manage departments', 'Institution approvals'],
  },
]

const FEATURES = [
  { icon: 'tasks', title: 'Assignments and grading', text: 'Post work for a class, collect submissions and give marks.' },
  { icon: 'check', title: 'Attendance', text: 'Mark and monitor attendance from class to department.' },
  { icon: 'bell', title: 'Targeted updates', text: 'Circulars flow from management to HODs, faculty and students.' },
  { icon: 'calendar', title: 'Timetable and exams', text: 'Schedules and results where students can find them.' },
  { icon: 'inbox', title: 'Approvals', text: 'Leave and permission requests go to the right person.' },
  { icon: 'phone', title: 'Works on every device', text: 'Use it on desktop, tablet or phone, and install it later.' },
]

const FLOW = ['Create your account', 'Join your college', 'Do everything in one place']

export default function Landing() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-x-0 top-0 -z-0 h-72 bg-gradient-to-b from-brand-50 to-white" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
            A PGR Tech product
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            One Campus. One Platform.
            <br />
            <span className="bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent">
              Every Action.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-500">
            PGR WorkSphere brings students, faculty, in-charges, HODs and college management into one
            platform, so fewer things live in paperwork and scattered chats.
          </p>

          <div className="mt-9 flex justify-center">
            <Link to="/register" className="btn btn-primary px-6 py-3 text-base shadow-lift">
              Get started free <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          <ol className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-center gap-3 sm:flex-row sm:gap-2">
            {FLOW.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                  {step}
                </span>
                {i < FLOW.length - 1 && (
                  <Icon name="arrow" className="hidden h-4 w-4 text-ink-400 sm:block" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Dashboards preview */}
      <section id="dashboards" className="scroll-mt-20 border-y border-ink-200 bg-ink-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">One platform. Different dashboards.</h2>
            <p className="mt-3 text-ink-500">
              Everyone logs in to the same app and sees what matters for their role. Pick a role to see
              what it looks like.
            </p>
          </div>
          <div className="mt-10">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">Built for everyone on campus</h2>
          <p className="mt-3 text-ink-500">Each person gets tools that fit their role.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.name} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon name={r.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{r.name}</h3>
              <p className="mt-1 text-sm text-ink-500">{r.text}</p>
              <ul className="mt-4 space-y-2">
                {r.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-ink-600">
                    <Icon name="check" className="h-4 w-4 text-accent-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-y border-ink-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything your campus needs</h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-500/10 text-accent-600">
                  <Icon name={f.icon} />
                </span>
                <div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-ink-500">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="scroll-mt-20 bg-ink-900">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2">
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Icon name="shield" className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-white">
              People only see what is meant for them
            </h2>
            <p className="mt-3 text-ink-300">
              Access follows role, department and class, and is enforced in the database, not just on
              screen.
            </p>
          </div>
          <ul className="space-y-3">
            {['Role-based access for every designation', 'Secure sign-in and sessions', 'Class and department level privacy'].map((x) => (
              <li key={x} className="flex items-start gap-3 rounded-lg bg-ink-800 p-4 text-sm text-ink-200">
                <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight">Ready to bring your campus together?</h2>
        <Link to="/register" className="btn btn-primary mt-8 px-6 py-3 text-base shadow-lift">
          Create free account
        </Link>
      </section>
    </>
  )
}
