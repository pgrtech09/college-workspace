import { Link } from 'react-router-dom'
import Logo from '../components/ui/Logo.jsx'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-50 px-4 text-center">
      <Logo />
      <p className="mt-10 text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-ink-500">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary mt-8">Go to home</Link>
    </div>
  )
}
