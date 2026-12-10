import Icon from './Icon'
import OverflowMenu from './OverflowMenu'

export default function TicketCard({ ticket, leaving = false, index = 0, onViewQr, onCancel, onLeaveWaitlist, showToast }) {
  const isWaitlist = ticket.type === 'waitlist'

  const menuItems = isWaitlist
    ? [{ label: 'Leave waitlist', icon: 'logout', danger: true, onClick: () => onLeaveWaitlist(ticket) }]
    : [
        { label: 'Download PDF', icon: 'download', onClick: () => showToast('Downloading pass PDF...') },
        { label: 'Add to Apple Wallet', icon: 'wallet', onClick: () => showToast('Added pass to Apple Wallet') },
        { label: 'Cancel ticket', icon: 'cancel', danger: true, onClick: () => onCancel(ticket) },
      ]

  return (
    <div
      className={`group bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-300 flex items-stretch animate-rise-in ${
        leaving ? 'opacity-0 scale-[0.98] -translate-x-3 pointer-events-none' : ''
      }`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="w-24 sm:w-36 shrink-0 overflow-hidden rounded-l-xl bg-slate-100">
        <img
          src={ticket.image}
          alt=""
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${isWaitlist ? 'grayscale-[40%]' : ''}`}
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
          {isWaitlist ? (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 flex items-center gap-1">
              <Icon name="hourglass_top" className="text-[13px]" />
              Waitlist · #{ticket.position}
            </span>
          ) : (
            <>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                {ticket.tier}
              </span>
              <button
                type="button"
                onClick={() => onViewQr(ticket)}
                className="h-8 px-3 rounded-lg bg-primary hover:bg-on-primary-fixed-variant text-white text-[12px] font-medium flex items-center gap-1.5 shadow-sm whitespace-nowrap"
              >
                {/* Wrapped: the Google Fonts icon CSS would override `hidden` on the icon itself */}
                <span className="hidden sm:flex">
                  <Icon name="qr_code_2" className="text-[16px]" />
                </span>
                View QR
              </button>
            </>
          )}
          <OverflowMenu items={menuItems} label={`More actions for ${ticket.title}`} />
        </div>
      </div>
    </div>
  )
}
