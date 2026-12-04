import { Link } from 'react-router-dom'

export default function Logo({ dark = false, to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-lg font-extrabold text-white shadow-sm">
        P
      </span>
      <span className="leading-tight">
        <span className={`block text-base font-bold ${dark ? 'text-white' : 'text-ink-900'}`}>
          PGR WorkSphere
        </span>
        <span className={`block text-[11px] font-medium uppercase tracking-wider ${dark ? 'text-ink-400' : 'text-ink-500'}`}>
          by PGR Tech
        </span>
      </span>
    </Link>
  )
}
