import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

// Shell only. It becomes live when the notification tables exist (Phases 3 and 4).
export default function NotificationBell({ unread = 0 }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    function onClick(e) {
      if (box.current && !box.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative rounded-lg p-2 text-ink-500 hover:bg-ink-100"
        aria-label="Notifications"
      >
        <Icon name="bell" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-80 max-w-[90vw] overflow-hidden">
          <div className="border-b border-ink-200 px-4 py-3">
            <p className="text-sm font-semibold text-ink-900">Notifications</p>
          </div>
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-medium text-ink-900">You are all caught up</p>
            <p className="mt-1 text-xs text-ink-500">
              Assignment, announcement and approval alerts will appear here once the notification
              system is connected.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
