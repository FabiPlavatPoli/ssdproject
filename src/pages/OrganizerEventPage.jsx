import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Page from '../components/Page'
import Icon from '../components/Icon'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'
import { btn, card } from '../components/ui'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../auth/useAuth'
import { authErrorMessage } from '../auth/roles'
import { categoryLabel } from '../data/events'
import { cancelEvent, cancelEventTickets, deleteEvent, eventImage, formatStart, syncEventPrice, updateEvent, watchEvent } from '../services/events'
import { watchTicketTypes } from '../services/ticketTypes'
import { watchDiscountCodes } from '../services/discountCodes'
import EventFormModal from '../components/organizer/EventFormModal'
import CancelEventModal from '../components/CancelEventModal'
import LiveStatsDrawer from '../components/organizer/LiveStatsDrawer'
import TicketTypesPanel from '../components/organizer/TicketTypesPanel'
import DiscountCodesPanel from '../components/organizer/DiscountCodesPanel'

const STATUS = {
  pending: { label: 'In review', className: 'bg-amber-50 text-amber-700 ring-amber-200' },
  approved: { label: 'Live', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  rejected: { label: 'Rejected', className: 'bg-rose-50 text-rose-700 ring-rose-200' },
  cancelled: { label: 'Cancelled', className: 'bg-slate-100 text-slate-600 ring-slate-200' },
}

function Spinner() {
  return (
    <Page className="py-24 flex justify-center">
      <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
    </Page>
  )
}

/** Organizer's page for one event: details & poster (UC5), ticket types and discount codes (UC6). */
export default function OrganizerEventPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [event, setEvent] = useState(undefined) // undefined = loading, null = missing / no access
  const [types, setTypes] = useState([])
  const [codes, setCodes] = useState([])
  const [editing, setEditing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [statsOpen, setStatsOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, showToast] = useToast()

  useEffect(() => watchEvent(id, setEvent, () => setEvent(null)), [id])

  const isOwner = !!event && event.organizerId === user.uid

  useEffect(() => {
    if (!isOwner) return
    const fail = (err) => showToast(authErrorMessage(err), 'error')
    const subs = [watchTicketTypes(id, setTypes, fail), watchDiscountCodes(user, id, setCodes, fail)]
    return () => subs.forEach((u) => u())
  }, [id, isOwner, user, showToast])

  // Finish cancelling tickets if an earlier cancellation was interrupted (closed tab, lost connection).
  const cancelled = isOwner && event.status === 'cancelled'
  const organizerId = event?.organizerId
  useEffect(() => {
    if (cancelled) cancelEventTickets({ id, organizerId }).catch((err) => showToast(authErrorMessage(err), 'error'))
  }, [cancelled, id, organizerId, showToast])

  // Keep the event's "from" price in step with its cheapest ticket type on sale.
  useEffect(() => {
    if (!isOwner || cancelled) return
    const onSale = types.filter((t) => t.active)
    if (onSale.length && Math.min(...onSale.map((t) => t.price)) !== event.price) syncEventPrice(id, types).catch(() => {})
  }, [types, isOwner, cancelled, event?.price, id])

  if (event === undefined || deleting) return <Spinner />
  if (!event || !isOwner) {
    return (
      <Page className="text-center py-20">
        <h1 className="font-headline text-[22px] font-bold text-slate-900">Event not found</h1>
        <p className="text-[13px] text-slate-500 mt-2">It may have been deleted, or it belongs to another organizer.</p>
        <Link to="/organizer" className={`${btn.secondary} mt-6`}>
          Back to Studio
        </Link>
      </Page>
    )
  }

  const status = STATUS[event.status] ?? STATUS.pending

  const save = async (form) => {
    const { resubmitted } = await updateEvent(user, event, form)
    setEditing(false)
    showToast(resubmitted ? 'Saved and sent back for review.' : 'Event updated.')
  }

  const askDelete = () =>
    setConfirm({
      title: `Delete “${event.title}”?`,
      body:
        event.status === 'approved'
          ? 'This event is live. Deleting removes it from Discover, along with its ticket types, discount codes and poster. This can’t be undone.'
          : 'This removes the event, its ticket types, discount codes and poster. This can’t be undone.',
      onConfirm: async () => {
        setDeleting(true)
        try {
          await deleteEvent(user, event)
          navigate('/organizer', { replace: true, state: { toast: `“${event.title}” deleted.` } })
        } catch (err) {
          setDeleting(false)
          showToast(authErrorMessage(err), 'error')
          setConfirm(null)
        }
      },
    })

  return (
    <Page>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-slate-500 text-[13px] mb-4 min-w-0" aria-label="Breadcrumb">
        <Link className="hover:text-slate-900 flex items-center gap-1 font-medium shrink-0" to="/organizer">
          <Icon name="arrow_back" className="text-[15px]" />
          Studio
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-900 font-medium truncate">{event.title}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-headline text-[22px] font-bold text-slate-900 tracking-tight truncate">{event.title}</h1>
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ring-1 shrink-0 ${status.className}`}>{status.label}</span>
        </div>
        <div className="flex items-center flex-wrap gap-2 sm:shrink-0">
          {event.status === 'approved' && (
            <Link to={`/events/${event.id}`} className={btn.ghost}>
              <Icon name="open_in_new" className="text-[17px]" />
              View
            </Link>
          )}
          {['approved', 'cancelled'].includes(event.status) && (
            <button type="button" className={btn.secondary} onClick={() => setStatsOpen(true)}>
              <Icon name="monitoring" className="text-[17px]" />
              Live stats
            </button>
          )}
          {!cancelled && (
            <button type="button" className={btn.secondary} onClick={() => setEditing(true)}>
              <Icon name="edit" className="text-[17px]" />
              Edit
            </button>
          )}
          {event.status === 'approved' && (
            <button type="button" className={`${btn.secondary} hover:!text-rose-600 hover:!border-rose-200`} onClick={() => setCancelling(true)}>
              <Icon name="event_busy" className="text-[17px]" />
              Cancel
            </button>
          )}
          <button type="button" className={`${btn.secondary} hover:!text-rose-600 hover:!border-rose-200`} onClick={askDelete}>
            <Icon name="delete" className="text-[17px]" />
            Delete
          </button>
        </div>
      </div>

      {cancelled && (
        <div className="mb-5 p-3.5 rounded-xl bg-slate-100 text-[13px] text-slate-700">
          <p className="font-semibold">This event is cancelled</p>
          {event.cancelReason && <p className="mt-0.5">Reason: {event.cancelReason}</p>}
        </div>
      )}

      {event.status === 'rejected' && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 ring-1 ring-rose-200 text-[13px] text-rose-800 flex items-start gap-2 animate-fade-in">
          <Icon name="report" className="text-[18px] shrink-0" />
          <div>
            <p className="font-semibold">Rejected by an admin</p>
            {event.rejectionReason && <p className="mt-0.5">Reason: {event.rejectionReason}</p>}
            <p className="mt-1 text-rose-700">Edit the event to fix it — saving sends it back for review.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Details */}
        <section className={`${card} overflow-hidden lg:col-span-5`}>
          <div className="relative aspect-[16/9] bg-slate-100">
            <img src={eventImage(event)} alt="" className="w-full h-full object-cover" />
            {!event.posterUrl && !cancelled && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="absolute inset-0 flex items-end justify-center pb-3 bg-gradient-to-t from-black/50 to-transparent text-white text-[12px] font-medium"
              >
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm">
                  <Icon name="add_photo_alternate" className="text-[16px]" />
                  Placeholder image — add a poster
                </span>
              </button>
            )}
          </div>
          <dl className="p-4 divide-y divide-slate-100 text-[13px]">
            {[
              ['Date', formatStart(event.startsAt)],
              ['Venue', event.venue],
              ['City', event.city || 'Not set'],
              ['Cancel until', event.cancelUntil ? event.cancelUntil.toDate().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Event start'],
              ['Category', categoryLabel(event.category)],
              ['Capacity', `${event.capacity} seats`],
              ['From', event.price > 0 ? `$${Number(event.price).toFixed(2)}` : 'Free'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-medium text-slate-900 text-right truncate">{v}</dd>
              </div>
            ))}
            {event.description && <p className="pt-3 text-slate-600 whitespace-pre-line leading-relaxed">{event.description}</p>}
          </dl>
        </section>

        {/* Ticket types + discount codes */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {!cancelled && (
            <>
              <TicketTypesPanel user={user} event={event} types={types} showToast={showToast} onConfirmDelete={setConfirm} />
              <DiscountCodesPanel user={user} event={event} codes={codes} showToast={showToast} onConfirmDelete={setConfirm} />
            </>
          )}
        </div>
      </div>

      {editing && <EventFormModal event={event} onClose={() => setEditing(false)} onSubmit={save} />}
      {statsOpen && <LiveStatsDrawer event={event} onClose={() => setStatsOpen(false)} />}
      {cancelling && (
        <CancelEventModal
          event={event}
          onClose={() => setCancelling(false)}
          onConfirm={async (reason) => {
            await cancelEvent(user, event, reason)
            setCancelling(false)
            showToast('Event cancelled.')
          }}
        />
      )}
      {confirm && (
        <ConfirmModal
          title={confirm.title}
          body={confirm.body}
          onClose={() => setConfirm(null)}
          onConfirm={async () => {
            await confirm.onConfirm()
            setConfirm(null)
          }}
        />
      )}
      <Toast {...toast} />
    </Page>
  )
}
