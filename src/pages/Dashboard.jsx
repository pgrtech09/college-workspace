import EmptyState from '../components/ui/EmptyState.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { useRolePreview } from '../app/providers/RolePreviewProvider.jsx'
import { DASHBOARDS } from '../config/dashboards.js'
import { roleLabel } from '../config/navigation.js'

export default function Dashboard() {
  const { role } = useRolePreview()
  const config = DASHBOARDS[role] || DASHBOARDS.student

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Layout preview.</strong> This shows the {roleLabel(role)} dashboard design. It has no
        real college data yet. Real roles and data arrive in the next phases.
      </div>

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
