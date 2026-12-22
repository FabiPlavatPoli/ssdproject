import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal, { ModalHeader } from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'
import { authErrorMessage } from '../../auth/roles'
import { clock, eventStats, recentCheckIns } from '../../lib/eventStats'
import { money } from '../../lib/pricing'
import { watchEventTickets } from '../../services/tickets'
import { watchTicketTypes } from '../../services/ticketTypes'

const heading = 'text-[12px] font-semibold text-slate-500 mb-2'

/** UC7: live sales and attendance for one event. Mount only while open. */
export default function LiveStatsDrawer({ event, onClose }) {
  const [types, setTypes] = useState(null)
  const [tickets, setTickets] = useState(null)
  const [error, setError] = useState('')
  const { id, organizerId } = event

  useEffect(() => {
    const fail = (err) => setError(authErrorMessage(err))
    const subs = [watchTicketTypes(id, setTypes, fail), watchEventTickets({ id, organizerId }, setTickets, fail)]
    return () => subs.forEach((unsubscribe) => unsubscribe())
  }, [id, organizerId])

  const stats = useMemo(() => (types && tickets ? eventStats(types, tickets) : null), [types, tickets])
  const recent = useMemo(() => recentCheckIns(tickets ?? []).slice(0, 8), [tickets])

  return (
    <Modal open onClose={onClose} variant="drawer">
      <div>
        <ModalHeader
          title="Live stats"
          subtitle={event.title}
          onClose={onClose}
          icon={<div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />}
        />
        {error ? (
          <p className="p-6 text-[13px] text-rose-600" role="alert">
            {error}
          </p>
        ) : !stats ? (
          <div className="py-16 flex justify-center">
            <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
          </div>
        ) : (
          <div className="p-5 space-y-6">
            <dl className="grid grid-cols-2 gap-3">
              {[
                ['Tickets sold', stats.sold],
                ['Revenue', money(stats.revenue)],
                ['Places left', stats.remaining],
                ['Checked in', `${stats.checkedIn} of ${stats.sold}`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-200 p-3.5">
                  <dt className="text-[12px] text-slate-500">{label}</dt>
                  <dd key={value} className="text-[20px] font-bold text-slate-900 tracking-tight mt-0.5 animate-pop origin-left">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <section>
              <h4 className={heading}>By ticket type</h4>
              {stats.byType.length === 0 && <p className="text-[13px] text-slate-500">No ticket types yet.</p>}
              <ul className="space-y-3.5">
                {stats.byType.map((t) => (
                  <li key={t.id}>
                    <div className="flex justify-between gap-3 text-[13px]">
                      <span className="font-medium text-slate-900 truncate">{t.name}</span>
                      <span className="text-slate-500 shrink-0">
                        {t.sold}/{t.capacity} · {money(t.revenue)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-500"
                        style={{ width: `${Math.min(100, (t.sold / t.capacity) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h4 className={heading}>Recent check-ins</h4>
              {recent.length === 0 && <p className="text-[13px] text-slate-500">Nobody has checked in yet.</p>}
              <ul className="divide-y divide-slate-100 text-[13px]">
                {recent.map((t) => (
                  <li key={t.id} className="py-2 flex justify-between gap-3">
                    <span className="truncate">
                      <span className="font-medium text-slate-900">{t.holderName}</span>{' '}
                      <span className="text-slate-500">· {t.ticketTypeName}</span>
                    </span>
                    <span className="text-slate-400 shrink-0">{clock(t.at)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
      <div className="p-5 flex gap-2">
        {event.status === 'approved' && (
          <Link to={`/check-in?event=${id}`} className={`${btn.primary} flex-1`}>
            <Icon name="qr_code_scanner" className="text-[18px]" />
            Open check-in
          </Link>
        )}
        <button className={`${btn.secondary} flex-1`} onClick={onClose} type="button">
          Close
        </button>
      </div>
    </Modal>
  )
}
