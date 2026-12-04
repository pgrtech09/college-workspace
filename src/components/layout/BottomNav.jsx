import { NavLink } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'

// Mobile only. Hidden on desktop.
export default function BottomNav({ items, onMore }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 bg-white lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      aria-label="Quick navigation"
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
              isActive ? 'text-brand-600' : 'text-ink-500'
            }`
          }
        >
          <Icon name={item.icon} className="h-5 w-5" />
          {item.label}
        </NavLink>
      ))}
      <button
        type="button"
        onClick={onMore}
        className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-ink-500"
      >
        <Icon name="menu" className="h-5 w-5" />
        More
      </button>
    </nav>
  )
}
