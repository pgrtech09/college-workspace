import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import BottomNav from './BottomNav.jsx'
import Icon from '../ui/Icon.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'
import NotificationBell from '../ui/NotificationBell.jsx'
import { isProfileComplete, useAuth } from '../../app/providers/AuthProvider.jsx'
import { getBottomItems, getSections, roleLabel } from '../../config/navigation.js'

function getInitials(name, email) {
  const source = (name || email || '?').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return source.slice(0, 2).toUpperCase()
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { user, profile, profileLoading, signOut } = useAuth()
  const navigate = useNavigate()

  const role = profile && profile.role_type ? profile.role_type : 'student'
  const displayName = profile && profile.full_name ? profile.full_name : user ? user.email : 'User'
  const classLine =
    profile && profile.role_type === 'student'
      ? [
          profile.department,
          profile.year_of_study ? 'Year ' + profile.year_of_study : '',
          profile.section ? 'Section ' + profile.section : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : ''

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar
        sections={getSections(role)}
        open={open}
        onClose={() => setOpen(false)}
        roleLabel={roleLabel(role)}
        onLogout={handleLogout}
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
              <p className="text-xs font-medium uppercase tracking-wider text-ink-400">{roleLabel(role)}</p>
              {classLine && <p className="truncate text-sm font-semibold text-ink-900">{classLine}</p>}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <NotificationBell unread={0} />
            <div className="ml-1 hidden text-right sm:block">
              <p className="max-w-[180px] truncate text-sm font-semibold text-ink-900">{displayName}</p>
              <p className="max-w-[180px] truncate text-xs text-ink-500">{user ? user.email : ''}</p>
            </div>
            <Link
              to="/app/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700"
              aria-label="Open profile"
            >
              {getInitials(profile ? profile.full_name : '', user ? user.email : '')}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8">
          {!profileLoading && profile && !isProfileComplete(profile) && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <span>Complete your profile by adding your name and phone number.</span>
              <Link to="/app/profile" className="font-semibold underline">
                Open profile
              </Link>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      <BottomNav items={getBottomItems(role)} onMore={() => setOpen(true)} />
    </div>
  )
}
