import Modal from './Modal'
import Icon from './Icon'
import QrPlaceholder from './QrPlaceholder'

// Distance from the top of the ticket to the perforation; the side notches are cut out at this height.
const NOTCH_Y = '128px'
const NOTCH_R = '11px'

// Two half-masks, each with one circular cut-out on its outer edge → a ticket with side notches.
const ticketMask = {
  WebkitMask: `radial-gradient(circle ${NOTCH_R} at left ${NOTCH_Y}, #0000 98%, #000) left / 51% 100% no-repeat,
               radial-gradient(circle ${NOTCH_R} at right ${NOTCH_Y}, #0000 98%, #000) right / 51% 100% no-repeat`,
  mask: `radial-gradient(circle ${NOTCH_R} at left ${NOTCH_Y}, #0000 98%, #000) left / 51% 100% no-repeat,
         radial-gradient(circle ${NOTCH_R} at right ${NOTCH_Y}, #0000 98%, #000) right / 51% 100% no-repeat`,
}

export default function TicketQrModal({ ticket, onClose }) {
  if (!ticket) return null
  const rows = [
    ['Ticket', `#${ticket.id}`],
    ['Pass', ticket.tier],
    ['Seat', ticket.seat],
    ['Entry', ticket.entryInfo],
  ].filter(([, v]) => v)

  return (
    <Modal open onClose={onClose} maxWidth="max-w-sm" variant="custom">
      {/* Shadow lives on the wrapper because the mask would clip a box-shadow */}
      <div key={ticket.id} className="animate-ticket-in origin-bottom drop-shadow-[0_24px_40px_rgba(61,0,38,0.3)]">
        <div className="relative bg-white rounded-3xl overflow-hidden" style={ticketMask}>
          {/* One-time shine across the whole ticket */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 z-20 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shine" />

          {/* Top stub */}
          <div className="relative h-[128px] px-6 pt-5 pb-4 bg-gradient-to-br from-on-primary-fixed-variant to-primary text-white">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
            <p className="text-[12px] font-semibold text-white/80">{ticket.date}</p>
            <h3 className="font-headline text-[19px] font-bold leading-tight mt-1 pr-8 line-clamp-2">{ticket.title}</h3>
            <p className="text-[12px] text-white/75 mt-1 truncate flex items-center gap-1">
              <Icon name="location_on" className="text-[14px]" />
              {ticket.venue}
            </p>
          </div>

          {/* Perforation */}
          <div className="relative h-0">
            <div className="absolute left-4 right-4 -top-px border-t-2 border-dashed border-slate-200" />
          </div>

          {/* QR + details */}
          <div className="px-6 pt-6 pb-6 flex flex-col items-center">
            <div className="relative p-3 rounded-2xl ring-1 ring-slate-200 bg-white">
              <div className="animate-qr-reveal">
                <QrPlaceholder variant={ticket.qrVariant} className="w-44 h-44 text-slate-900" />
              </div>
              {/* Scan line that "prints" the code */}
              <div className="pointer-events-none absolute left-1 right-1 h-0.5 rounded-full bg-primary shadow-[0_0_12px_3px_rgba(164,48,115,0.55)] animate-qr-sweep" />
            </div>
            <p className="text-[12px] text-slate-500 mt-3 animate-rise-in" style={{ animationDelay: '900ms' }}>
              Show this code at the entrance
            </p>

            <dl className="w-full mt-4 divide-y divide-slate-100 text-[13px]">
              {rows.map(([k, v], i) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-4 py-2 animate-rise-in"
                  style={{ animationDelay: `${950 + i * 70}ms` }}
                >
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium text-slate-900 text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Modal>
  )
}
