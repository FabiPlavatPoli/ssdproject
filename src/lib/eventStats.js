const cents = (n) => Math.round(n * 100) / 100

/** UC7: dashboard figures from an event's ticket types and tickets. Cancelled tickets don't count. */
export function eventStats(types, tickets) {
  const live = tickets.filter((t) => t.status !== 'cancelled')
  const byType = types.map((type) => {
    const own = live.filter((t) => t.ticketTypeId === type.id)
    return { id: type.id, name: type.name, sold: own.length, capacity: type.quantity, revenue: cents(own.reduce((n, t) => n + t.paid, 0)) }
  })
  const capacity = byType.reduce((n, t) => n + t.capacity, 0)
  return {
    byType,
    sold: live.length,
    capacity,
    remaining: Math.max(0, capacity - live.length),
    revenue: cents(live.reduce((n, t) => n + t.paid, 0)),
    checkedIn: live.filter((t) => t.status === 'used').length,
  }
}

/** Checked-in tickets, latest first. A just-written check-in has no server time yet, so it goes on top. */
export const recentCheckIns = (tickets) =>
  tickets
    .filter((t) => t.status === 'used')
    .map((t) => ({ ...t, at: t.checkedInAt?.toDate() ?? new Date() }))
    .sort((a, b) => b.at - a.at)

export const clock = (date) => date.toTimeString().slice(0, 5)
