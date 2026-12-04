import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import BottomNav from './BottomNav.jsx'
import Icon from '../ui/Icon.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'
import NotificationBell from '../ui/NotificationBell.jsx'
import { useRolePreview } from '../../app/providers/RolePreviewProvider.jsx'
import { ROLES, getBottomItems, getSections, roleLabel } from '../../config/navigation.js'

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { role, setRole } = useRolePreview()

  return (
    <div className="flex min-h-screen">
      <Sidebar
        sections={getSections(role)}
        open={open}
        onClose={() => setOpen(false)}
        roleLabel={roleLabel(role)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-ink-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Preview as</p>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="max-w-[200px] truncate rounded-md border-0 bg-transparent p-0 pr-6 text-sm font-semibold text-ink-900 focus:outline-none focus:ring-0"
                aria-label="Preview as role"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <NotificationBell unread={0} />
            <Link
              to="/app/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700"
              aria-label="Open profile"
            >
              PG
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8">
          <Outlet />
        </main>
      </div>

      <BottomNav items={getBottomItems(role)} onMore={() => setOpen(true)} />
    </div>
  )
}
