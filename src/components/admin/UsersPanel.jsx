import { useMemo, useState } from 'react'
import Icon from '../Icon'
import { btnSm, card, pill, searchInput } from '../ui'

const ROLE_STYLE = {
  Attendee: { pill: 'bg-surface-container-high text-on-surface', avatar: 'bg-primary-fixed text-primary' },
  Organizer: { pill: 'bg-secondary-fixed text-on-secondary-fixed', avatar: 'bg-secondary-fixed text-secondary' },
  Admin: { pill: 'bg-primary-fixed text-on-primary-fixed', avatar: 'bg-primary text-on-primary' },
}

const initials = (name) =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()


export default function UsersPanel({ users, onChangeRole, onBlock, onUnblock }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const counts = useMemo(
    () => ({
      all: users.length,
      Attendee: users.filter((u) => u.role === 'Attendee').length,
      Organizer: users.filter((u) => u.role === 'Organizer').length,
      Admin: users.filter((u) => u.role === 'Admin').length,
      Blocked: users.filter((u) => u.blocked).length,
    }),
    [users],
  )

  const rows = useMemo(() => {
    const q = query.toLowerCase().trim()
    return users.filter((u) => {
      const matchesFilter = filter === 'all' || (filter === 'Blocked' ? u.blocked : u.role === filter)
      const matchesQuery =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.affiliation.toLowerCase().includes(q)
      return matchesFilter && matchesQuery
    })
  }, [users, query, filter])

  const chips = [
    ['all', `All (${counts.all})`],
    ['Attendee', `Attendees (${counts.Attendee})`],
    ['Organizer', `Organizers (${counts.Organizer})`],
    ['Admin', `Admins (${counts.Admin})`],
    ['Blocked', `Blocked (${counts.Blocked})`],
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md w-full">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400" />
          <input
            className={searchInput}
            placeholder="Search users"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {chips.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setFilter(id)} className={pill(filter === id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={`${card} overflow-hidden`}>
        {/* Phones: stacked cards */}
        <ul className="md:hidden divide-y divide-slate-100">
          {rows.map((u) => {
            const style = ROLE_STYLE[u.role]
            return (
              <li key={u.id} className={`p-4 animate-fade-in ${u.blocked ? 'bg-error-container/10' : ''}`}>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 ${
                      u.blocked ? 'bg-error-container text-error' : style.avatar
                    }`}
                  >
                    {initials(u.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[14px] font-semibold truncate ${u.blocked ? 'text-error' : 'text-slate-900'}`}>{u.name}</p>
                    <p className="text-[12px] text-slate-500 truncate">{u.email}</p>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap text-[11px] font-semibold">
                  <span className={`px-2 py-0.5 rounded-full ${style.pill}`}>
                    {u.role}
                    {u.roleNote ? ` (${u.roleNote})` : ''}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full ${u.blocked ? 'bg-error text-on-error' : 'bg-tertiary-fixed text-on-tertiary-fixed'}`}>
                    {u.blocked ? 'Blocked' : 'Active'}
                  </span>
                  <span className="font-normal text-slate-400 truncate">{u.affiliation}</span>
                </div>
                {!u.protected && (
                  <div className="mt-3 flex gap-2">
                    {u.blocked ? (
                      <button className={`${btnSm.secondary} flex-1`} onClick={() => onUnblock(u)} type="button">
                        Unblock
                      </button>
                    ) : (
                      <>
                        <button className={`${btnSm.secondary} flex-1`} onClick={() => onChangeRole(u)} type="button">
                          Change role
                        </button>
                        <button
                          className={`${btnSm.secondary} flex-1 hover:!text-rose-600 hover:!border-rose-200`}
                          onClick={() => onBlock(u)}
                          type="button"
                        >
                          Block
                        </button>
                      </>
                    )}
                  </div>
                )}
              </li>
            )
          })}
          {rows.length === 0 && <li className="py-10 text-center text-slate-500 text-[13px]">No users match these filters.</li>}
        </ul>

        {/* Tablets and up: table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left font-body-md text-body-md text-on-surface border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-200">
                <th className="py-space-sm px-space-md">User</th>
                <th className="py-space-sm px-space-md">Role</th>
                <th className="py-space-sm px-space-md">Affiliation</th>
                <th className="py-space-sm px-space-md">Registered</th>
                <th className="py-space-sm px-space-md">Status</th>
                <th className="py-space-sm px-space-md text-right"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {rows.map((u, i) => {
                const style = ROLE_STYLE[u.role]
                return (
                  <tr
                    key={u.id}
                    className={`transition-colors duration-300 animate-fade-in ${
                      u.blocked ? 'bg-error-container/10 hover:bg-error-container/20' : 'hover:bg-surface-container-low'
                    }`}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <td className="py-space-md px-space-md">
                      <div className="flex items-center gap-space-sm">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 transition-colors ${
                            u.blocked ? 'bg-error-container text-error' : style.avatar
                          }`}
                        >
                          {initials(u.name)}
                        </div>
                        <div>
                          <div className={`font-label-lg text-label-lg font-semibold ${u.blocked ? 'text-error' : 'text-on-surface'}`}>
                            {u.name}
                          </div>
                          <div className="font-body-sm text-body-sm text-on-surface-variant">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-space-md px-space-md whitespace-nowrap">
                      <span
                        key={u.role}
                        className={`inline-flex items-center px-space-sm py-0.5 rounded-full font-label-sm text-label-sm font-semibold animate-pop ${style.pill}`}
                      >
                        {u.role}
                        {u.roleNote ? ` (${u.roleNote})` : ''}
                      </span>
                    </td>
                    <td className="py-space-md px-space-md">
                      {u.affiliationNote ? (
                        <>
                          <div className="font-label-md text-label-md font-semibold text-on-surface">{u.affiliation}</div>
                          <div className="font-body-sm text-body-sm text-on-surface-variant">{u.affiliationNote}</div>
                        </>
                      ) : (
                        <span className="text-on-surface-variant">{u.affiliation}</span>
                      )}
                    </td>
                    <td className="py-space-md px-space-md whitespace-nowrap">
                      <span className={`font-body-sm text-body-sm font-medium ${u.blocked ? 'text-error/90' : 'text-on-surface-variant'}`}>
                        {u.registered}
                      </span>
                    </td>
                    <td className="py-space-md px-space-md">
                      {u.blocked ? (
                        <span className="inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full font-label-sm text-label-sm bg-error text-on-error font-semibold animate-pop">
                          <span className="w-1.5 h-1.5 rounded-full bg-surface-container-lowest" />
                          Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container" />
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-space-md px-space-md text-right whitespace-nowrap">
                      {u.protected ? (
                        <span className="text-[12px] text-slate-400 italic">That’s you</span>
                      ) : u.blocked ? (
                        <button
                          className={btnSm.secondary}
                          onClick={() => onUnblock(u)}
                          type="button"
                        >
                          Unblock
                        </button>
                      ) : (
                        <div className="inline-flex items-center justify-end gap-space-xs">
                          <button
                            className={btnSm.secondary}
                            onClick={() => onChangeRole(u)}
                            type="button"
                          >
                            Change role
                          </button>
                          <button
                            className={`${btnSm.secondary} hover:!text-rose-600 hover:!border-rose-200`}
                            onClick={() => onBlock(u)}
                            type="button"
                          >
                            Block
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-on-surface-variant font-body-sm text-body-sm">
                    No users match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-100 text-[12px] text-slate-500">
          Showing {rows.length} of {users.length} accounts
        </div>
      </div>
    </div>
  )
}
