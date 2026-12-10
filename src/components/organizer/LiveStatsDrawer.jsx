import { Link } from 'react-router-dom'
import Modal, { ModalHeader } from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'

export default function LiveStatsDrawer({ event, gateLog, onClose }) {
  if (!event) return null
  const pct = Math.round((event.sold / event.capacity) * 100)
  const remaining = event.capacity - event.sold

  return (
    <Modal open onClose={onClose} variant="drawer">
      <div>
        <ModalHeader
          title="Live stats"
          subtitle={event.title}
          onClose={onClose}
          icon={<div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />}
        />
        <div className="p-space-lg space-y-space-md">
          <div className="p-space-md rounded-xl bg-primary text-on-primary flex items-center justify-between gap-space-sm">
            <div>
              <div className="font-label-lg text-label-lg font-semibold">Check-in scanner</div>
              <div className="font-body-sm text-body-sm text-white/80">
                Scan tickets at the entrance
              </div>
            </div>
            <Link
              className="p-2.5 rounded-lg bg-surface-container-lowest text-primary hover:bg-surface-container transition-colors shrink-0"
              to="/check-in"
              aria-label="Open QR scanner"
            >
              <Icon name="qr_code_scanner" />
            </Link>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-low flex items-center gap-space-md">
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                <path
                  className="text-surface-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${pct}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-headline-sm text-headline-sm text-on-surface">
                {pct}%
              </div>
            </div>
            <div>
              <div className="font-label-lg text-label-lg text-on-surface font-semibold">
                {pct >= 90 ? 'Almost sold out' : 'On sale'}
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {event.sold} of {event.capacity} sold · {remaining} left
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-label-md text-label-md text-on-surface uppercase tracking-wider mb-space-sm">
              Recent check-ins
            </h4>
            <div className="space-y-space-xs font-body-sm text-body-sm">
              {gateLog.map((g) => (
                <div key={g.name} className="p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-on-surface">{g.name}</div>
                    <div className="text-on-surface-variant text-[11px]">{g.detail}</div>
                  </div>
                  {g.valid ? (
                    <span className="font-label-sm text-label-sm text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
                      VALID
                    </span>
                  ) : (
                    <span className="font-label-sm text-label-sm text-error bg-error-container/40 px-2 py-0.5 rounded-full font-semibold">
                      DUPLICATE
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="p-space-lg bg-surface-container-low">
        <button className={`w-full py-2.5 text-center ${btn.secondary}`} onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  )
}
