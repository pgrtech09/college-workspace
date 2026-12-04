import { useLocation } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState.jsx'

export default function ComingSoon() {
  const { pathname } = useLocation()
  const last = pathname.split('/').filter(Boolean).pop() || 'page'
  const title = last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, ' ')

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="card mt-6">
        <EmptyState
          icon="layers"
          title={title + ' is coming soon'}
          text="This section will be built in a later phase of PGR WorkSphere."
        />
      </div>
    </div>
  )
}
