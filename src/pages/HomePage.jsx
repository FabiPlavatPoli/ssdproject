import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from '../data/events'
import EventCard from '../components/EventCard'
import Icon from '../components/Icon'
import Page, { PageHeader } from '../components/Page'
import { pill, searchInput } from '../components/ui'
import { DATE_FILTERS, citiesOf, filterEvents } from '../lib/eventFilters'
import { toPublicEvent, watchApprovedEvents } from '../services/events'
import { watchAllTicketTypes } from '../services/ticketTypes'

const PER_PAGE = 9
const NO_FILTERS = { query: '', category: 'all', date: 'any', city: '' }
const select =
  'h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-[13px] text-slate-700 focus:outline-none focus:border-primary min-w-0'
const pageButton = 'w-7 h-7 rounded text-[12px] font-medium flex items-center justify-center transition-colors disabled:opacity-30'

/** UC1: browse, search and filter approved events. */
export default function HomePage() {
  const [events, setEvents] = useState(null) // null = loading
  const [failed, setFailed] = useState(false)
  const [types, setTypes] = useState([])
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(1)

  useEffect(
    () =>
      watchApprovedEvents(
        (list) => setEvents(list.map(toPublicEvent)),
        () => {
          setEvents([])
          setFailed(true)
        },
      ),
    [],
  )
  useEffect(() => watchAllTicketTypes(setTypes, () => setTypes([])), [])

  // Sold out = has ticket types on sale and none of them has a place left.
  const soldOut = useMemo(() => {
    const left = {}
    for (const t of types) if (t.active) left[t.eventId] = (left[t.eventId] ?? 0) + Math.max(0, t.quantity - t.sold)
    return new Set(Object.keys(left).filter((id) => left[id] === 0))
  }, [types])

  const filtered = useMemo(() => filterEvents(events ?? [], filters), [events, filters])
  const cities = useMemo(() => citiesOf(events ?? []), [events])

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const current = Math.min(page, pages)
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE)
  const isFiltered = Object.keys(NO_FILTERS).some((k) => filters[k] !== NO_FILTERS[k])

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(1)
  }

  return (
    <Page>
      <PageHeader
        title="Discover"
        meta={
          events && (
            <>
              <span key={filtered.length} className="inline-block animate-pop">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'event' : 'events'}
            </>
          )
        }
      />

      {/* Search & filters */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 sm:max-w-md">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]" />
            <input
              type="text"
              placeholder="Search events"
              aria-label="Search events by title"
              value={filters.query}
              onChange={(e) => setFilter('query', e.target.value)}
              className={searchInput}
            />
          </div>
          <div className="flex gap-2">
            <select aria-label="Date" className={`${select} flex-1`} value={filters.date} onChange={(e) => setFilter('date', e.target.value)}>
              {DATE_FILTERS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
            <select aria-label="City" className={`${select} flex-1`} value={filters.city} onChange={(e) => setFilter('city', e.target.value)}>
              <option value="">All cities</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => setFilter('category', c.id)} className={pill(filters.category === c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Event grid */}
      {events === null ? (
        <div className="py-16 flex justify-center">
          <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
        </div>
      ) : visible.length > 0 ? (
        <div key={`${JSON.stringify(filters)}|${current}`} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {visible.map((event, i) => (
            <EventCard key={event.id} index={i} event={event} soldOut={soldOut.has(event.id)} />
          ))}
        </div>
      ) : (
        <div className="text-center text-[13px] text-slate-500 py-16 mb-10 animate-fade-in">
          <p>
            {failed
              ? 'Events couldn’t be loaded. Check your connection and refresh the page.'
              : isFiltered
                ? 'No events match your filters.'
                : 'No upcoming events yet.'}
          </p>
          {isFiltered && !failed && (
            <button type="button" onClick={() => setFilters(NO_FILTERS)} className="mt-2 text-primary font-medium hover:underline">
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <nav className="flex items-center justify-center gap-1.5 py-6" aria-label="Pages">
          <button aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)} className={`${pageButton} text-slate-600 hover:bg-slate-100`}>
            <Icon name="chevron_left" className="text-[16px]" />
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              aria-current={n === current ? 'page' : undefined}
              className={`${pageButton} ${n === current ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {n}
            </button>
          ))}
          <button aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)} className={`${pageButton} text-slate-600 hover:bg-slate-100`}>
            <Icon name="chevron_right" className="text-[16px]" />
          </button>
        </nav>
      )}
    </Page>
  )
}
