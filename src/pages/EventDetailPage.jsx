import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Page from '../components/Page'
import { getEventDetails } from '../data/events'
import { toPublicEvent, watchEvent } from '../services/events'
import { toTiers, watchTicketTypes } from '../services/ticketTypes'
import { placeOrder } from '../services/orders'
import { joinWaitlist, leaveWaitlist, watchMyWaitlist } from '../services/waitlist'
import { authErrorMessage } from '../auth/roles'
import { useAuth } from '../auth/useAuth'
import Icon from '../components/Icon'
import Toast from '../components/Toast'
import { useNow } from '../hooks/useNow'
import { useToast } from '../hooks/useToast'
import CheckoutModal from '../components/CheckoutModal'
import EventInfo from '../components/event/EventInfo'
import TicketPanel from '../components/event/TicketPanel'
import BookingConfirmedModal from '../components/event/BookingConfirmedModal'
import JoinWaitlistModal from '../components/event/JoinWaitlistModal'

/** Event page with live availability, checkout (UC2) and waiting list (UC4). */
export default function EventDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const uid = user?.uid
  const navigate = useNavigate()
  const location = useLocation()
  const [loaded, setLoaded] = useState({ id: null, event: null })
  const [types, setTypes] = useState({ id: null, list: [] })
  const [waitlist, setWaitlist] = useState([])
  const [cart, setCart] = useState(null)
  const [order, setOrder] = useState(null)
  const [waitlistTier, setWaitlistTier] = useState(null)
  const [toast, showToast] = useToast()
  const now = useNow()

  // Rules only expose approved and cancelled events publicly, so a refused read also means "not found".
  useEffect(
    () =>
      watchEvent(
        id,
        (e) => setLoaded({ id, event: ['approved', 'cancelled'].includes(e?.status) ? e : null }),
        () => setLoaded({ id, event: null }),
      ),
    [id],
  )
  useEffect(() => watchTicketTypes(id, (list) => setTypes({ id, list }), () => setTypes({ id, list: [] })), [id])
  useEffect(() => {
    if (uid) return watchMyWaitlist(uid, setWaitlist, () => setWaitlist([]))
  }, [uid])

  const tiers = useMemo(() => toTiers(types.list), [types])
  const waitingFor = useMemo(() => new Set(uid ? waitlist.map((w) => w.ticketTypeId) : []), [uid, waitlist])

  if (loaded.id !== id || types.id !== id) {
    return (
      <Page className="py-24 flex justify-center">
        <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
      </Page>
    )
  }

  if (!loaded.event) {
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

  const event = toPublicEvent(loaded.event)
  const details = getEventDetails(event)
  const started = new Date(loaded.event.startsAt) <= now

  // Browsing is public; buying and queueing need an account. Login brings the user back here.
  const withAccount = (action) => (arg) => (user ? action(arg) : navigate('/login', { state: { from: location.pathname } }))

  const pay = async () => {
    const placed = await placeOrder(user, id, cart.quantities, cart.discount?.code ?? null)
    setCart(null)
    setOrder(placed)
    // The buyer no longer needs a place in the queue for what they just bought.
    Object.keys(cart.quantities)
      .filter((typeId) => waitingFor.has(typeId))
      .forEach((typeId) => leaveWaitlist(typeId, user.uid).catch(() => {}))
  }

  const confirmWaitlist = async () => {
    const tier = waitlistTier
    try {
      await joinWaitlist(user, loaded.event, tier)
      showToast(`You're on the ${tier.name} waitlist.`)
    } catch (err) {
      // The rules only refuse this when a place was freed in the meantime.
      showToast(err?.code === 'permission-denied' ? `${tier.name} isn't sold out any more.` : authErrorMessage(err), 'error')
    } finally {
      setWaitlistTier(null)
    }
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
        <TicketPanel
          key={`${event.id}:${order?.id}`} // start empty again after an order
          eventId={event.id}
          tiers={tiers}
          closedReason={
            loaded.event.status === 'cancelled'
              ? `This event was cancelled.${loaded.event.cancelReason ? ` Reason: ${loaded.event.cancelReason}` : ''}`
              : started
                ? 'This event has started, so tickets are no longer on sale.'
                : null
          }
          signedIn={!!user}
          waitingFor={waitingFor}
          onCheckout={withAccount(setCart)}
          onJoinWaitlist={withAccount(setWaitlistTier)}
        />
      </div>

      {cart && <CheckoutModal event={event} cart={cart} onClose={() => setCart(null)} onConfirm={pay} />}
      <BookingConfirmedModal order={order} event={event} details={details} onClose={() => setOrder(null)} />
      {waitlistTier && (
        <JoinWaitlistModal tier={waitlistTier} email={user?.email} onClose={() => setWaitlistTier(null)} onConfirm={confirmWaitlist} />
      )}
      <Toast {...toast} />
    </Page>
  )
}
