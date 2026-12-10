import { useEffect, useState } from 'react'
import Page from '../components/Page'
import { Link, useParams } from 'react-router-dom'
import { getEvent, getEventDetails } from '../data/events'
import { getEventById, toPublicEvent } from '../services/events'
import { getTicketTypes, toTiers } from '../services/ticketTypes'
import Icon from '../components/Icon'
import Toast from '../components/Toast'
import { useToast } from '../hooks/useToast'
import EventInfo from '../components/event/EventInfo'
import TicketPanel from '../components/event/TicketPanel'
import BookingConfirmedModal from '../components/event/BookingConfirmedModal'
import JoinWaitlistModal from '../components/event/JoinWaitlistModal'

const randomDigits = (n) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0')

export default function EventDetailPage() {
  const { id } = useParams()
  const sample = getEvent(id)
  const [remote, setRemote] = useState({ id: null, event: null })
  const [order, setOrder] = useState(null)
  const [waitlistTier, setWaitlistTier] = useState(null)
  const [toast, showToast] = useToast()

  // Not a sample event → look it up in Firestore (rules only expose approved events publicly).
  useEffect(() => {
    if (sample) return
    let cancelled = false
    Promise.all([getEventById(id), getTicketTypes(id).catch(() => [])])
      .then(([e, types]) => {
        if (cancelled) return
        if (!e || e.status !== 'approved') return setRemote({ id, event: null })
        const publicEvent = toPublicEvent(e)
        const tiers = toTiers(types)
        if (tiers.length) publicEvent.details.tiers = tiers
        setRemote({ id, event: publicEvent })
      })
      .catch(() => !cancelled && setRemote({ id, event: null }))
    return () => {
      cancelled = true
    }
  }, [id, sample])

  const event = sample ?? (remote.id === id ? remote.event : undefined)

  if (event === undefined) {
    return (
      <Page className="py-24 flex justify-center">
        <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
      </Page>
    )
  }

  if (!event) {
    return (
      <Page className="text-center py-16">
        <h1 className="font-headline text-[22px] font-bold text-slate-900 mb-2">Event not found</h1>
        <p className="text-[13px] text-on-surface-variant mb-6">This event may have been removed or the link is wrong.</p>
        <Link to="/" className="text-primary font-semibold text-[13px] hover:underline">
          Back to events
        </Link>
      </Page>
    )
  }

  const details = getEventDetails(event)

  const checkout = ({ count, total }) =>
    setOrder({
      count,
      total,
      orderId: `EP-${new Date().getFullYear()}-${randomDigits(5)}`,
      passCode: `EP-${randomDigits(4)}`,
    })

  const confirmWaitlist = ({ position }) => {
    setWaitlistTier(null)
    showToast(`You're #${position} on the ${waitlistTier.name} waitlist.`)
  }

  return (
    <Page>
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-slate-500 text-[13px] mb-6 min-h-9" aria-label="Breadcrumb">
        <Link className="hover:text-on-surface transition-colors flex items-center gap-1 font-medium" to="/">
          <Icon name="arrow_back" className="text-[15px]" />
          Events
        </Link>
        <span className="text-outline-variant">/</span>
        <span>{details.breadcrumb}</span>
        <span className="text-outline-variant">/</span>
        <span className="text-on-surface font-medium truncate max-w-[240px] md:max-w-none">{event.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <EventInfo event={event} details={details} />
        <TicketPanel key={event.id} tiers={details.tiers} onCheckout={checkout} onJoinWaitlist={setWaitlistTier} />
      </div>

      <BookingConfirmedModal order={order} event={event} details={details} onClose={() => setOrder(null)} />
      {waitlistTier && (
        <JoinWaitlistModal
          tier={waitlistTier}
          ahead={details.waitlistAhead}
          onClose={() => setWaitlistTier(null)}
          onConfirm={confirmWaitlist}
        />
      )}
      <Toast {...toast} />
    </Page>
  )
}
