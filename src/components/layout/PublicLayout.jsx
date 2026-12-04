import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import Logo from '../ui/Logo.jsx'
import Icon from '../ui/Icon.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'

const BASE = import.meta.env.BASE_URL

const LINKS = [
  { href: BASE + '#dashboards', label: 'Dashboards' },
  { href: BASE + '#roles', label: 'Roles' },
  { href: BASE + '#features', label: 'Features' },
  { href: BASE + '#security', label: 'Security' },
]

export default function PublicLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />

          <nav className="hidden items-center gap-8 md:flex">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium text-ink-600 hover:text-brand-600">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/register" className="btn btn-primary">Get started</Link>
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-ink-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-3 flex gap-2">
                <Link to="/login" className="btn btn-secondary flex-1">Log in</Link>
                <Link to="/register" className="btn btn-primary flex-1">Get started</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-ink-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-sm text-ink-500">
            &copy; {new Date().getFullYear()} PGR Tech. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
