import { Link } from 'react-router-dom'
import Modal from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'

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
            <p className="font-body-sm text-body-sm text-on-surface-variant">Order #{order.orderId}</p>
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
              <svg className="w-full h-full text-on-surface" fill="currentColor" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M0,0 h40 v40 h-40 z M10,10 h20 v20 h-20 z M60,0 h40 v40 h-40 z M70,10 h20 v20 h-20 z M0,60 h40 v40 h-40 z M10,70 h20 v20 h-20 z M45,15 h10 v10 h-10 z M60,60 h10 v10 h-10 z M80,60 h20 v10 h-20 z M60,80 h10 v20 h-10 z M80,80 h10 v10 h-10 z M90,90 h10 v10 h-10 z M45,45 h10 v25 h-10 z M25,45 h10 v10 h-10 z" />
              </svg>
            </div>
            <div className="flex-1 flex flex-col justify-center text-center sm:text-left gap-1">
              <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold">
                Pass code
              </span>
              <span className="font-headline-sm text-headline-sm font-mono font-bold text-primary tracking-widest">
                {order.passCode}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                {order.count === 1 ? '1 ticket' : `${order.count} tickets`}
              </span>
              <div className="flex items-center justify-center sm:justify-start gap-1 text-tertiary font-label-sm text-label-sm mt-1">
                <span className="w-2 h-2 rounded-full bg-tertiary" />
                <span>Confirmation email sent</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant pt-space-xs">
            <span>Total paid</span>
            <span className="font-bold text-on-surface text-label-lg">${order.total.toFixed(2)}</span>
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
