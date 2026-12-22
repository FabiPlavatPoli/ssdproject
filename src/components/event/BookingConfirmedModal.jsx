import { Link } from 'react-router-dom'
import Modal from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'
import QrCode from '../QrCode'
import { money } from '../../lib/pricing'

export default function BookingConfirmedModal({ order, event, details, onClose }) {
  if (!order) return null
  const when = `${details.timeRange} · ${details.venueFull}`

  return (
    <Modal open onClose={onClose} maxWidth="max-w-lg">
      <div className="flex flex-col gap-space-lg">
        <div className="flex items-center gap-space-sm pr-8">
          <div className="w-12 h-12 rounded-full bg-surface-container text-tertiary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
              check_circle
            </span>
          </div>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Booking confirmed</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Order {order.id}</p>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-md">
          <div className="flex items-center justify-between gap-2 pb-space-xs">
            <div>
              <div className="font-label-lg text-label-lg text-on-surface font-bold">{event.title}</div>
              <div className="font-body-sm text-body-sm text-on-surface-variant">{when}</div>
            </div>
            <span className="px-2 py-1 rounded bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-bold uppercase shrink-0">
              Pass ready
            </span>
          </div>
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col sm:flex-row items-center justify-between gap-space-md">
            <div className="w-28 h-28 p-2 rounded-lg bg-surface-container-lowest flex items-center justify-center">
              {/* Decorative QR-style graphic */}
              <QrCode value={order.ticketIds[0]} className="w-full h-full" />
            </div>
            <div className="flex-1 flex flex-col justify-center text-center sm:text-left gap-1">
              <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold">
                {order.count === 1 ? 'Ticket' : 'First ticket'}
              </span>
              <span className="font-headline-sm text-headline-sm font-mono font-bold text-primary tracking-wide">
                {order.ticketIds[0]}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                {order.count === 1 ? '1 ticket' : `${order.count} tickets`}
              </span>
              <div className="flex items-center justify-center sm:justify-start gap-1 text-tertiary font-label-sm text-label-sm mt-1">
                <span className="w-2 h-2 rounded-full bg-tertiary" />
                <span>Saved in My tickets</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant pt-space-xs">
            <span>Total paid</span>
            <span className="font-bold text-on-surface text-label-lg">{money(order.total)}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-space-sm flex-wrap">
          <button
            className={btn.secondary}
            onClick={onClose}
            type="button"
          >
            Keep browsing
          </button>
          <Link
            to="/tickets"
            className={btn.primary}
          >
            <Icon name="wallet" className="text-[18px]" />
            <span>View my tickets</span>
          </Link>
        </div>
      </div>
    </Modal>
  )
}
