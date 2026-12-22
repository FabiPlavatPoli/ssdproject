import { Link } from 'react-router-dom'
import { btnSm } from './ui'
import Icon from './Icon'
import OverflowMenu from './OverflowMenu'

const STATUS = {
  valid: { label: 'Valid', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70' },
  used: { label: 'Used', className: 'bg-slate-100 text-slate-600 ring-slate-200' },
  cancelled: { label: 'Cancelled', className: 'bg-rose-50 text-rose-700 ring-rose-200/70' },
}
const chip = 'px-2.5 py-1 rounded-full text-[11px] font-semibold ring-1'

/** One ticket, or one waiting-list entry when `waitlist` is set. */
export default function TicketCard({ ticket, waitlist = false, index = 0, onViewQr, onCancel, onLeaveWaitlist }) {
  const status = STATUS[ticket.status] ?? STATUS.valid
  const faded = waitlist || ticket.past || ticket.status !== 'valid'

  const menuItems = waitlist
    ? [{ label: 'Leave waitlist', icon: 'logout', danger: true, onClick: () => onLeaveWaitlist(ticket) }]
    : ticket.canCancel
      ? [{ label: 'Cancel ticket', icon: 'cancel', danger: true, onClick: () => onCancel(ticket) }]
      : []

  return (
    <div
      className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-300 flex items-stretch animate-rise-in"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="w-24 sm:w-36 shrink-0 overflow-hidden rounded-l-xl bg-slate-100">
        <img
          src={ticket.image}
          alt=""
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${faded ? 'grayscale-[60%]' : ''}`}
        />
      </div>

      <div className="flex-1 min-w-0 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-primary">{ticket.date}</p>
          <h2 className="text-[16px] font-bold text-slate-900 tracking-tight truncate mt-0.5">{ticket.title}</h2>
          <p className="text-[13px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
            <Icon name="location_on" className="text-[15px] text-slate-400" />
            {ticket.venue}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className="text-[12px] text-slate-500">{ticket.tier}</span>
          {waitlist ? (
            ticket.canClaim ? (
              <Link to={`/events/${ticket.eventId}`} className={btnSm.primary}>
                Buy by {ticket.claimUntil.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              </Link>
            ) : (
              <span className={`${chip} bg-amber-50 text-amber-700 ring-amber-200/70 flex items-center gap-1`}>
                <Icon name="hourglass_top" className="text-[13px]" />
                {ticket.eventCancelled ? 'Event cancelled' : ticket.status === 'waiting' ? 'Waiting' : 'Offer expired'}
              </span>
            )
          ) : (
            <>
              <span className={`${chip} ${status.className}`}>{ticket.status === 'cancelled' && ticket.eventCancelled ? 'Event cancelled' : status.label}</span>
              {ticket.status === 'valid' && (
                <button type="button" onClick={() => onViewQr(ticket)} className={btnSm.primary}>
                  {/* Wrapped: the Google Fonts icon CSS would override `hidden` on the icon itself */}
                  <span className="hidden sm:flex">
                    <Icon name="qr_code_2" className="text-[16px]" />
                  </span>
                  View QR
                </button>
              )}
            </>
          )}
          {menuItems.length > 0 && <OverflowMenu items={menuItems} label={`More actions for ${ticket.title}`} />}
        </div>
      </div>
    </div>
  )
}
