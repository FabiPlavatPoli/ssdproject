import { Link, NavLink, useLocation } from 'react-router-dom'
import { useNavRole } from '../navigation/useNavRole'
import { NAV_BY_ROLE, ROLE_META } from '../navigation/navConfig'
import Icon from './Icon'
import UserMenu from './UserMenu'
import { PAGE_WIDTH } from './ui'

const BADGE_STYLE = {
  organizer: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  admin: 'bg-inverse-surface text-inverse-on-surface',
}

export default function Header() {
  const { pathname } = useLocation()
  const { role } = useNavRole()
  const links = NAV_BY_ROLE[role]
  const badge = ROLE_META[role].badge

  const isActive = (link, navActive) => navActive || (link.alsoActiveFor ?? []).some((p) => pathname.startsWith(p))

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-white border-b border-slate-200">
      <div className={`h-14 ${PAGE_WIDTH} flex items-center justify-between gap-4`}>
        <div className="flex items-center gap-8 min-w-0">
          <Link to="/" className="flex items-center gap-2 text-slate-900 tracking-tight font-semibold text-[15px] shrink-0">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-white text-[12px] font-bold">E</div>
            <span className="font-bold tracking-tight">EventPulse</span>
            {badge && (
              <span
                key={role}
                className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide animate-pop ${BADGE_STYLE[role]}`}
              >
                {badge}
              </span>
            )}
          </Link>

          {/* Keyed by role so the link set animates in when the role changes */}
          <nav key={role} className="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-500 animate-fade-in">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                className={({ isActive: navActive }) =>
                  `relative px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
                    isActive(link, navActive)
                      ? 'text-primary font-semibold bg-primary-fixed/50'
                      : 'hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Icon name={link.icon} className="text-[17px]" />
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <UserMenu />
        </div>
      </div>

      {/* Compact nav for small screens */}
      <nav key={`m-${role}`} className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto no-scrollbar text-[12px] font-medium text-slate-500 animate-fade-in">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end
            className={({ isActive: navActive }) =>
              `px-2.5 py-1 rounded-lg flex items-center gap-1 whitespace-nowrap ${
                isActive(link, navActive) ? 'text-primary font-semibold bg-primary-fixed/50' : 'hover:text-slate-900'
              }`
            }
          >
            <Icon name={link.icon} className="text-[15px]" />
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
