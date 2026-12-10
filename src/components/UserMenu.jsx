import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import Icon from './Icon'

const iconBtn =
  'w-8 h-8 rounded-full flex items-center justify-center ring-1 transition-colors'

export default function UserMenu() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // The menu remembers which page it was opened on, so it closes by itself when you navigate.
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === location.pathname
  const setOpen = (value) => setOpenOn(value ? location.pathname : null)
  const ref = useRef(null)

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpenOn(null)
    const onKey = (e) => e.key === 'Escape' && setOpenOn(null)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) {
    return (
      <button
        type="button"
        aria-label="Sign in"
        title="Sign in"
        onClick={() => navigate('/login', { state: { from: location.pathname } })}
        className={`${iconBtn} bg-primary-fixed text-primary ring-primary/15 hover:bg-primary hover:text-white hover:ring-primary`}
      >
        <Icon name="person" className="text-[20px]" />
      </button>
    )
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${iconBtn} ${
          open ? 'bg-primary text-white ring-primary' : 'bg-primary text-white ring-primary/30 hover:bg-on-primary-fixed-variant'
        }`}
      >
        <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: '"FILL" 1' }} aria-hidden="true">
          person
        </span>
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-200/60 overflow-hidden origin-top-right animate-dialog-in"
        >
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-[13px] font-semibold text-slate-900 truncate">{user.name}</p>
            <p className="text-[12px] text-slate-500 truncate">{user.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-primary-fixed text-primary text-[11px] font-semibold capitalize">
              {user.role}
              {user.organization ? ` · ${user.organization}` : ''}
            </span>
          </div>
          <div className="py-1 text-[13px]">
            <Link to="/tickets" role="menuitem" className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50">
              <Icon name="confirmation_number" className="text-[18px] text-slate-400" />
              My tickets
            </Link>
            {(user.role === 'organizer' || user.role === 'admin') && (
              <Link to="/organizer" role="menuitem" className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50">
                <Icon name="storefront" className="text-[18px] text-slate-400" />
                Studio
              </Link>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={async () => {
                setOpen(false)
                await signOut()
                navigate('/')
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-rose-600 hover:bg-rose-50 text-left"
            >
              <Icon name="logout" className="text-[18px]" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
