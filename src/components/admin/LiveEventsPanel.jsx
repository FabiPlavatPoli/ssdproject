import { Link } from 'react-router-dom'
import { btnSm, card, sectionTitle } from '../ui'
import { eventImage, formatStart } from '../../services/events'

/** Published events, with the option to remove one that breaks the platform rules. */
export default function LiveEventsPanel({ events, onRemove }) {
  return (
    <div>
      <h2 className={`${sectionTitle} mb-4`}>Live events</h2>
      {events.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-slate-500">No live events.</p>
      ) : (
        <ul className={`${card} divide-y divide-slate-100`}>
          {events.map((e) => (
            <li key={e.id} className="p-3 flex items-center gap-3">
              <img src={eventImage(e)} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100" />
              <div className="flex-1 min-w-0">
                <Link to={`/events/${e.id}`} className="block text-[14px] font-semibold text-slate-900 truncate hover:text-primary">
                  {e.title}
                </Link>
                <p className="text-[12px] text-slate-500 truncate">
                  {e.organization || e.organizerName} · {formatStart(e.startsAt)}
                </p>
              </div>
              <button type="button" onClick={() => onRemove(e)} className={`${btnSm.secondary} hover:!text-rose-600 hover:!border-rose-200`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
