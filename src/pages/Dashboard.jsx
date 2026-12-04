import EmptyState from '../components/ui/EmptyState.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { useAuth } from '../app/providers/AuthProvider.jsx'
import { DASHBOARDS } from '../config/dashboards.js'
import { roleLabel } from '../config/navigation.js'

export default function Dashboard() {
  const { profile, membership, membershipLoading } = useAuth()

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

  const role = membership.role
  const config = DASHBOARDS[role] || DASHBOARDS.student
  const firstName = profile && profile.full_name ? profile.full_name.split(' ')[0] : ''

  return (
    <div className="mx-auto max-w-6xl">
      {firstName && <p className="text-sm text-ink-500">Hello, {firstName}</p>}
      <h1 className="text-2xl font-bold">{roleLabel(role)} dashboard</h1>
      <p className="mt-1 text-sm text-ink-500">{config.tagline}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {config.stats.map((s) => (
          <StatCard key={s.label} label={s.label} value="-" icon={s.icon} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="border-b border-ink-200 px-5 py-4">
            <h2 className="font-semibold">{config.main.title}</h2>
          </div>
          <EmptyState icon={config.main.icon} title="Nothing here yet" text={config.main.empty} />
        </section>

        <section className="card">
          <div className="border-b border-ink-200 px-5 py-4">
            <h2 className="font-semibold">{config.side.title}</h2>
          </div>
          <EmptyState icon={config.side.icon} title="Nothing here yet" text={config.side.empty} />
        </section>
      </div>
    </div>
  )
}
