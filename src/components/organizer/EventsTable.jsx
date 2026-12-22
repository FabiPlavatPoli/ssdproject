import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../Icon'
import OverflowMenu from '../OverflowMenu'
import { eventImage, formatStart } from '../../services/events'

const STATUS = {
  pending: { label: 'In review', className: 'bg-amber-50 text-amber-700' },
  approved: { label: 'Live', className: 'bg-emerald-50 text-emerald-700' },
  rejected: { label: 'Rejected', className: 'bg-rose-50 text-rose-700' },
  cancelled: { label: 'Cancelled', className: 'bg-slate-100 text-slate-600' },
}

export default function EventsTable({ events, loading, onStats, onCancel, onDelete, onCreate }) {
  const [query, setQuery] = useState('')
  const rows = useMemo(() => {
    const q = query.toLowerCase().trim()
    return q ? events.filter((e) => e.title.toLowerCase().includes(q)) : events
  }, [events, query])

  return (
    <section className="bg-white rounded-xl border border-slate-200">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-slate-900 whitespace-nowrap">Your events</h2>
        <div className="relative w-full max-w-[200px] min-w-0">
          <Icon name="search" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-slate-400" />
          <input
            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[12px] placeholder:text-slate-400 focus:outline-none focus:border-primary"
            placeholder="Search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-10 flex justify-center">
          <span className="w-5 h-5 rounded-full border-2 border-slate-200 border-t-primary animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="px-4 py-10 text-center">
          <p className="text-[14px] font-semibold text-slate-800">No events yet</p>
          <p className="text-[13px] text-slate-500 mt-1">
            <button type="button" onClick={onCreate} className="text-primary font-medium hover:underline">
              Create your first event
            </button>{' '}
            and submit it for review.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((e) => {
            const status = STATUS[e.status] ?? STATUS.pending
            const items = [
              ...(e.status === 'approved' ? [{ label: 'Live stats', icon: 'monitoring', onClick: () => onStats(e) }] : []),
              ...(e.status === 'approved' ? [{ label: 'Cancel event', icon: 'event_busy', danger: true, onClick: () => onCancel(e) }] : []),
              { label: 'Delete', icon: 'delete', danger: true, onClick: () => onDelete(e) },
            ]
            return (
              <li key={e.id} className="flex items-center gap-2 pr-3 hover:bg-slate-50/70 transition-colors animate-fade-in">
                <Link to={`/organizer/events/${e.id}`} className="flex-1 min-w-0 flex items-start gap-3 pl-4 py-3 group">
                  <img src={eventImage(e)} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0 bg-slate-100" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-slate-900 truncate group-hover:text-primary transition-colors">
                      {e.title}
                    </span>
                    <p className="text-[12px] text-slate-400 flex items-center gap-1.5 flex-wrap mt-0.5">
                      <span>{formatStart(e.startsAt)}</span>
                      <span>· {e.capacity} seats</span>
                      <span>· {e.price > 0 ? `from $${e.price}` : 'Free'}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${status.className}`}>
                        {status.label}
                      </span>
                    </p>
                    {e.status === 'rejected' && e.rejectionReason && (
                      <p className="mt-1.5 text-[12px] text-rose-700 bg-rose-50 rounded-md px-2 py-1">Reason: {e.rejectionReason}</p>
                    )}
                  </div>
                  <Icon name="chevron_right" className="text-[20px] text-slate-300 self-center hidden sm:block" />
                </Link>
                <OverflowMenu label={`Actions for ${e.title}`} items={items} />
              </li>
            )
          })}
          {rows.length === 0 && <li className="px-4 py-8 text-center text-[12px] text-slate-500">No events match “{query}”.</li>}
        </ul>
      )}
    </section>
  )
}
