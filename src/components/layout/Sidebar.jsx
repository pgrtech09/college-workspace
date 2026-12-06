import { NavLink } from 'react-router-dom'
import Logo from '../ui/Logo.jsx'
import Icon from '../ui/Icon.jsx'

const BUILT = [
  '/app',
  '/app/profile',
  '/app/departments',
  '/app/classes',
  '/app/subjects',
  '/app/people',
  '/app/activity',
  '/app/teaching',
  '/app/timetable',
  '/app/materials',
  '/app/attendance',
  '/app/assignments',
  '/app/submissions',
  '/app/announcements',
  '/app/leave',
  '/app/requests',
  '/app/approvals',
]

export default function Sidebar({ sections, open, onClose, roleLabel, onLogout }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 transform flex-col bg-ink-900 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center px-5">
          <Logo dark to="/app" />
        </div>

        <div className="px-5 pb-2">
          <span className="inline-block rounded-full bg-brand-600/20 px-3 py-1 text-xs font-semibold text-brand-300">
            {roleLabel}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2">
          {sections.map((section) => (
            <div key={section.title} className="mb-4">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to + item.label}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-brand-600 text-white'
                          : 'text-ink-300 hover:bg-ink-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon name={item.icon} className="h-5 w-5" />
                    <span className="flex-1">{item.label}</span>
                    {!BUILT.includes(item.to) && (
                      <span className="rounded bg-ink-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink-400">
                        Soon
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-3 border-t border-ink-800 p-4">
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full rounded-lg bg-ink-800 px-3 py-2 text-left text-sm font-medium text-ink-200 hover:bg-ink-700 hover:text-white"
            >
              Log out
            </button>
          )}
          <NavLink to="/" className="block text-sm font-medium text-ink-400 hover:text-white">
            &larr; Back to website
          </NavLink>
        </div>
      </aside>
    </>
  )
}
