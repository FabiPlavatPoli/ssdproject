import { clock } from '../../lib/eventStats'

const STYLES = {
  admitted: { box: 'bg-emerald-50 ring-emerald-200', icon: 'check_circle', iconColor: 'text-emerald-600', title: 'Admitted' },
  duplicate: { box: 'bg-amber-50 ring-amber-200', icon: 'warning', iconColor: 'text-amber-600', title: 'Already checked in' },
  cancelled: { box: 'bg-rose-50 ring-rose-200', icon: 'block', iconColor: 'text-rose-600', title: 'Ticket cancelled' },
  wrongevent: { box: 'bg-rose-50 ring-rose-200', icon: 'event_busy', iconColor: 'text-rose-600', title: 'Ticket for another event' },
  notfound: { box: 'bg-rose-50 ring-rose-200', icon: 'help', iconColor: 'text-rose-600', title: 'Ticket not found' },
}

const btn = 'h-9 px-4 rounded-lg text-[13px] font-medium'

export default function ScanResult({ result, onNext }) {
  if (!result) {
    return (
      <div className="rounded-xl bg-white border border-dashed border-slate-300 p-5 text-center">
        <p className="text-[14px] font-semibold text-slate-700">Waiting for a ticket</p>
        <p className="text-[12px] text-slate-500 mt-0.5">Scan a QR code or type a ticket ID.</p>
      </div>
    )
  }

  const s = STYLES[result.kind]
  const { ticket, code } = result
  const detail = ticket
    ? result.kind === 'duplicate'
      ? `${ticket.ticketTypeName} · checked in at ${ticket.checkedInAt ? clock(ticket.checkedInAt.toDate()) : 'an unknown time'}`
      : result.kind === 'wrongevent' ? ticket.eventTitle : ticket.ticketTypeName
    : code

  return (
    <div key={result.id} className={`rounded-xl ring-1 p-5 animate-dialog-in ${s.box}`}>
      <div className="flex items-start gap-3">
        <span className={`material-symbols-outlined text-[32px] ${s.iconColor}`} style={{ fontVariationSettings: '"FILL" 1' }} aria-hidden="true">
          {s.icon}
        </span>
        <div className="min-w-0">
          <p className={`text-[12px] font-semibold uppercase tracking-wide ${s.iconColor}`}>{s.title}</p>
          {ticket && <p className="text-[18px] font-bold text-slate-900 truncate">{ticket.holderName}</p>}
          <p className={`text-[13px] text-slate-600 truncate ${ticket ? '' : 'font-mono mt-0.5'}`}>{detail}</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={onNext} autoFocus className={`${btn} flex-1 bg-slate-900 text-white hover:bg-slate-700`}>
          Next
        </button>
      </div>
    </div>
  )
}
