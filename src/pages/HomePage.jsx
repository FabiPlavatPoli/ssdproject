import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, EVENTS } from '../data/events'
import EventCard from '../components/EventCard'
import CheckoutModal from '../components/CheckoutModal'
import WaitlistModal from '../components/WaitlistModal'
import Icon from '../components/Icon'
import Page, { PageHeader } from '../components/Page'
import { pill, searchInput } from '../components/ui'
import { toPublicEvent, watchApprovedEvents } from '../services/events'

export default function HomePage() {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [checkoutEvent, setCheckoutEvent] = useState(null)
  const [waitlistEvent, setWaitlistEvent] = useState(null)
  const [published, setPublished] = useState([])

  // Events approved by an admin (UC9) appear here live, before the sample events.
  useEffect(() => watchApprovedEvents((list) => setPublished(list.map(toPublicEvent)), () => setPublished([])), [])
  const allEvents = useMemo(() => [...published, ...EVENTS], [published])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    return allEvents.filter(
      (e) => (category === 'all' || e.category === category) && (q === '' || e.title.toLowerCase().includes(q)),
    )
  }, [allEvents, category, query])

  const confirmCheckout = () => {
    setCheckoutEvent(null)
    alert('Pass successfully secured! Check your "My Tickets" tab for the unique QR validation code.')
  }

  const confirmWaitlist = () => {
    setWaitlistEvent(null)
    alert('Added to waitlist queue! You will receive an automatic email if a seat is released.')
  }

  return (
    <Page>
      <PageHeader
        title="Discover"
        meta={
          <>
            <span key={filtered.length} className="inline-block animate-pop">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'event' : 'events'}
          </>
        }
      />

      {/* Search & category filters */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md w-full">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]" />
          <input
            type="text"
            placeholder="Search events"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={searchInput}
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={pill(category === c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Event grid */}
      {filtered.length > 0 ? (
        <div key={`${category}|${query}`} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {filtered.map((event, i) => (
            <EventCard
              key={event.id}
              index={i}
              event={event}
              onGetTicket={setCheckoutEvent}
              onJoinWaitlist={setWaitlistEvent}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-[13px] text-slate-500 py-16 mb-10 animate-fade-in">No events match your filters.</p>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-1.5 py-6">
        <button className="w-7 h-7 rounded text-[12px] font-medium text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-colors">
          <Icon name="chevron_left" className="text-[16px]" />
        </button>
        <button className="w-7 h-7 rounded text-[12px] font-medium bg-primary text-white flex items-center justify-center">1</button>
        <button className="w-7 h-7 rounded text-[12px] font-medium text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors">2</button>
        <button className="w-7 h-7 rounded text-[12px] font-medium text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors">3</button>
        <button className="w-7 h-7 rounded text-[12px] font-medium text-slate-600 flex items-center justify-center hover:bg-slate-100 transition-colors">
          <Icon name="chevron_right" className="text-[16px]" />
        </button>
      </div>

      <CheckoutModal
        key={checkoutEvent?.id ?? 'none'}
        event={checkoutEvent}
        onClose={() => setCheckoutEvent(null)}
        onConfirm={confirmCheckout}
      />
      <WaitlistModal event={waitlistEvent} onClose={() => setWaitlistEvent(null)} onConfirm={confirmWaitlist} />
    </Page>
  )
}
