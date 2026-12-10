import { btnSm, card } from '../ui'

export default function SubmissionCard({ submission: s, leaving, index, onDetails, onReject, onApprove }) {
  const flagged = !!s.flag

  return (
    <div
      className={`${card} p-4 transition-all duration-300 hover:shadow-md animate-rise-in ${flagged ? 'border-rose-200' : ''} ${leaving ? 'opacity-0 scale-[0.97] -translate-x-4 pointer-events-none' : ''}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md min-w-0">
          <img alt={s.title} className="w-16 h-16 rounded-lg object-cover shrink-0 bg-surface-container" src={s.image} />
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-space-xs flex-wrap">
              <h3 className="text-[15px] font-semibold text-slate-900 truncate">{s.title}</h3>
              {flagged ? (
                <span className="px-2 py-0.5 rounded-full font-label-sm text-label-sm bg-error-container text-on-error-container font-medium">
                  Flagged: {s.flag.label}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full font-label-sm text-label-sm bg-amber-50 text-amber-700 font-medium">
                  Pending
                </span>
              )}
            </div>
            <p className={`font-body-sm text-body-sm truncate ${flagged ? 'text-error/90' : 'text-on-surface-variant'}`}>
              {flagged
                ? `Organizer: ${s.organizer} · ${s.date} · ${s.flag.detail}`
                : `${s.organizer} · ${s.venue} · ${s.date} · ${s.seats} seats (${s.priceLabel})`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-space-xs shrink-0">
          <button className={btnSm.secondary} onClick={() => onDetails(s)} type="button">
            Details
          </button>
          {flagged ? (
            <button
              className={btnSm.danger}
              onClick={() => onReject(s)}
              type="button"
            >
              Reject
            </button>
          ) : (
            <>
              <button
                className={`${btnSm.secondary} hover:!text-rose-600 hover:!border-rose-200`}
                onClick={() => onReject(s)}
                type="button"
              >
                Reject
              </button>
              <button
                className={btnSm.primary}
                onClick={() => onApprove(s)}
                type="button"
              >
                Approve
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
