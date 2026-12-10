import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'
import Page from '../components/Page'
import { btn } from '../components/ui'

function Spinner() {
  return (
    <div className="py-24 flex justify-center" aria-label="Loading">
      <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" />
    </div>
  )
}

/** Route guard: requires a signed-in account, optionally with one of the given roles. */
export default function RequireRole({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) {
    return (
      <Page className="text-center py-20">
        <h1 className="font-headline text-[22px] font-bold text-slate-900">No access</h1>
        <p className="text-[13px] text-slate-500 mt-2">This page is only available to {roles.join(' and ')} accounts.</p>
        <Link to="/" className={`${btn.secondary} mt-6`}>
          Back to Discover
        </Link>
      </Page>
    )
  }
  return children
}
