import { useEffect, useMemo, useState } from 'react'
import Page, { PageHeader } from '../components/Page'
import { Link } from 'react-router-dom'
import TicketCard from '../components/TicketCard'
import TicketQrModal from '../components/TicketQrModal'
import CancelTicketModal from '../components/CancelTicketModal'
import Toast from '../components/Toast'
import { useNow } from '../hooks/useNow'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../auth/useAuth'
import { authErrorMessage } from '../auth/roles'
import { eventImage, formatStart, watchEvent } from '../services/events'
import { cancelDeadline, cancelTicket, watchMyTickets } from '../services/tickets'
import { leaveWaitlist, watchMyWaitlist } from '../services/waitlist'

/** Ticket or waitlist entry + its live event (if still available) → what the cards show. */
function toCard(item, event, now) {
  const startsAt = event?.startsAt ?? item.eventStartsAt
  const venue = event?.venue ?? item.eventVenue
  return {
    id: item.id,
    eventId: item.eventId,
    ticketTypeId: item.ticketTypeId,
    status: item.status,
    title: event?.title ?? item.eventTitle,
    startsAt,
    date: formatStart(startsAt),
    venue: event?.city ? `${venue}, ${event.city}` : venue,
    tier: item.ticketTypeName,
    holder: item.holderName,
    image: eventImage(event ?? { posterUrl: item.eventPosterUrl, category: item.eventCategory }),
    eventCancelled: event?.status === 'cancelled' || item.cancelledBy === 'event',
    past: new Date(startsAt) <= now,
    canCancel: item.status === 'valid' && event?.status === 'approved' && cancelDeadline(event) > now,
    claimUntil: item.claimUntil?.toDate() ?? null,
    canClaim: event?.status === 'approved' && item.status === 'notified' && item.claimUntil?.toDate() > now,
  }
}

// Usable tickets first (soonest at the top), then past, used and cancelled ones (latest at the top).
function sortCards(list) {
  const done = (c) => c.past || c.status === 'used' || c.status === 'cancelled'
  return list.sort((a, b) => {
    if (done(a) !== done(b)) return done(a) ? 1 : -1
    const diff = new Date(a.startsAt) - new Date(b.startsAt)
    return done(a) ? -diff : diff
  })
}

/** UC3: the user's tickets with QR codes. UC4: cancel a ticket, leave the waiting list. */
export default function TicketsPage() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState(null) // null = loading
  const [waitlist, setWaitlist] = useState([])
  const [events, setEvents] = useState({}) // id → event, or null when it is no longer available
  const [failed, setFailed] = useState(false)
  const [qrId, setQrId] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [toast, showToast] = useToast()
  const now = useNow()

  useEffect(
    () =>
      watchMyTickets(user.uid, setTickets, () => {
        setTickets([])
        setFailed(true)
      }),
    [user.uid],
  )
  useEffect(() => watchMyWaitlist(user.uid, setWaitlist, () => setWaitlist([])), [user.uid])

  // Follow each event, so a new date, venue or deadline shows up on tickets already bought.
  const eventIds = [...new Set([...(tickets ?? []), ...waitlist].map((i) => i.eventId))].sort().join('|')
  useEffect(() => {
    if (!eventIds) return
    const put = (id) => (e) => setEvents((all) => ({ ...all, [id]: e }))
    const subs = eventIds.split('|').map((id) => watchEvent(id, put(id), () => put(id)(null)))
    return () => subs.forEach((unsubscribe) => unsubscribe())
  }, [eventIds])

  const { ticketCards, waitCards } = useMemo(() => {
    const cards = (list) => sortCards(list.map((i) => toCard(i, events[i.eventId], now)))
    return { ticketCards: cards(tickets ?? []), waitCards: cards(waitlist) }
  }, [tickets, waitlist, events, now])

  // Looked up live: if the ticket is scanned or cancelled while the QR is open, the modal follows.
  const qrTicket = ticketCards.find((t) => t.id === qrId && t.status === 'valid') ?? null

  const confirmCancel = async () => {
    const ticket = cancelTarget
    try {
      await cancelTicket(ticket.id)
      showToast(`Ticket for ${ticket.title} cancelled.`)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    } finally {
      setCancelTarget(null)
    }
  }

  const leave = async (entry) => {
    try {
      await leaveWaitlist(entry.ticketTypeId, user.uid)
      showToast(`You left the ${entry.title} waitlist.`)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    }
  }

  const count = ticketCards.length

  return (
    <Page>
      <PageHeader title="My tickets" meta={tickets && `${count} ${count === 1 ? 'ticket' : 'tickets'}`} />

      {tickets === null ? (
        <div className="py-16 flex justify-center">
          <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
        </div>
      ) : count > 0 ? (
        <div className="flex flex-col gap-3">
          {ticketCards.map((ticket, i) => (
            <TicketCard key={ticket.id} index={i} ticket={ticket} onViewQr={(t) => setQrId(t.id)} onCancel={setCancelTarget} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center animate-fade-in">
          <p className="text-[14px] font-semibold text-slate-800">{failed ? 'Your tickets couldn’t be loaded' : 'No tickets yet'}</p>
          <p className="text-[13px] text-slate-500 mt-1">
            {failed ? (
              'Check your connection and refresh the page.'
            ) : (
              <>
                <Link to="/" className="text-primary font-medium hover:underline">
                  Discover events
                </Link>{' '}
                to get your first pass.
              </>
            )}
          </p>
        </div>
      )}

      {waitCards.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[15px] font-semibold text-slate-900 mb-3">Waitlist</h2>
          <div className="flex flex-col gap-3">
            {waitCards.map((entry, i) => (
              <TicketCard key={entry.id} index={i} ticket={entry} waitlist onLeaveWaitlist={leave} />
            ))}
          </div>
        </section>
      )}

      <TicketQrModal ticket={qrTicket} onClose={() => setQrId(null)} />
      <CancelTicketModal ticket={cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={confirmCancel} />
      <Toast {...toast} />
    </Page>
  )
}
