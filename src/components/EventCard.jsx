import { Link } from 'react-router-dom'
import { categoryLabel, formatPrice } from '../data/events'

export default function EventCard({ event, onGetTicket, onJoinWaitlist, index = 0 }) {
  const isFree = event.price === 0

  return (
    <div
      className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/70 transition-all duration-200 flex flex-col justify-between p-3.5 animate-rise-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <Link to={`/events/${event.id}`} className="block group">
        <div className="relative w-full h-44 rounded-lg overflow-hidden bg-slate-100 mb-3">
          <div
            className="w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-[1.02]"
            style={{ backgroundImage: `url('${event.image}')` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-1.5">
          <span>{categoryLabel(event.category)}</span>
          <span>{event.date}</span>
        </div>
        <h3 className="text-[14px] font-semibold text-slate-900 tracking-tight mb-1 truncate group-hover:text-primary transition-colors">
          {event.title}
        </h3>
        <p className="text-[12px] text-slate-500 mb-3">{event.city}</p>
      </Link>
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between mt-auto">
        <span className={`text-[13px] font-semibold ${isFree ? 'text-emerald-600' : 'text-slate-900'}`}>
          {formatPrice(event.price)}
        </span>
        {event.soldOut ? (
          <button
            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[12px] font-medium transition-colors"
            onClick={() => onJoinWaitlist(event)}
          >
            Waitlist
          </button>
        ) : (
          <button
            className="px-3 py-1 bg-primary hover:bg-on-primary-fixed-variant text-white rounded-md text-[12px] font-medium transition-colors"
            onClick={() => onGetTicket(event)}
          >
            Get ticket
          </button>
        )}
      </div>
    </div>
  )
}
