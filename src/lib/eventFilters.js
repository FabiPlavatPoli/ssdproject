const DAY = 86400000

export const DATE_FILTERS = [
  { id: 'any', label: 'Any date' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'month', label: 'Next 30 days' },
]

function matchesDate(startsAt, filter, now) {
  const start = new Date(startsAt)
  if (filter === 'today') return start.toDateString() === now.toDateString()
  if (filter === 'week') return start - now <= 7 * DAY
  if (filter === 'month') return start - now <= 30 * DAY
  return true
}

/** Ignore case and accents, so "timisoara" finds "Timișoara". */
const fold = (s = '') => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** UC1: upcoming events matching every filter, soonest first. */
export function filterEvents(events, { query = '', category = 'all', date = 'any', city = '' }, now = new Date()) {
  const q = fold(query)
  return events
    .filter(
      (e) =>
        new Date(e.startsAt) > now &&
        fold(e.title).includes(q) &&
        (category === 'all' || e.category === category) &&
        (!city || fold(e.city ?? '') === fold(city)) &&
        matchesDate(e.startsAt, date, now),
    )
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
}

/** Distinct cities, spelled as first entered. */
export function citiesOf(events) {
  const byKey = new Map()
  for (const e of events) if (e.city && !byKey.has(fold(e.city))) byKey.set(fold(e.city), e.city)
  return [...byKey.values()].sort((a, b) => a.localeCompare(b))
}
