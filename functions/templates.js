// UC13: the text of every email. Pure functions: data in, { subject, html } out.
export const APP_URL = 'https://proiectssd.web.app'

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c])

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "2026-05-23T20:00" → "23 May 2026, 20:00" (event times are stored as local wall-clock time) */
export function formatStart(startsAt) {
  const [date, time] = startsAt.split('T')
  const [y, m, d] = date.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}, ${time.slice(0, 5)}`
}

const place = (event) => [event.venue, event.city].filter(Boolean).join(', ')
const p = (html) => `<p style="margin:0 0 14px">${html}</p>`
const button = (path, label) =>
  `<p style="margin:22px 0"><a href="${APP_URL}${path}" style="background:#8a2f62;color:#fff;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:600">${esc(label)}</a></p>`
const eventBox = (event) =>
  `<p style="margin:0 0 14px;padding:14px;background:#faf3f6;border-radius:8px"><strong>${esc(event.title)}</strong><br>${esc(formatStart(event.startsAt))}<br>${esc(place(event))}</p>`

const mail = (subject, name, ...body) => ({
  subject,
  html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f1a1c;max-width:520px;margin:0 auto;padding:24px"><p style="font-size:18px;font-weight:700;color:#8a2f62;margin:0 0 20px">EventPulse</p>${p(`Hi ${esc(name)},`)}${body.join('')}</div>`,
})

export const welcome = (user) =>
  mail(
    'Welcome to EventPulse',
    user.name,
    p(user.role === 'organizer' ? 'Your organizer account is ready. Create your first event and send it for review.' : 'Your account is ready. Find an event and get your first ticket.'),
    user.role === 'organizer' ? button('/organizer', 'Create an event') : button('/', 'Discover events'),
  )

/** `tickets`: [{ id, ticketTypeName }]. Each QR code is attached to the message as `<id>@eventpulse`. */
export const orderConfirmation = (order, event, tickets) =>
  mail(
    `Your tickets for ${order.eventTitle}`,
    order.userName,
    p('Your order is confirmed. Show a QR code at the entrance for each person.'),
    eventBox(event),
    ...tickets.map(
      (t) =>
        `<p style="margin:0 0 18px;text-align:center"><img src="cid:${t.id}@eventpulse" width="180" height="180" alt="QR code for ${t.id}"><br><strong>${esc(t.ticketTypeName)}</strong><br><span style="font-family:monospace">${t.id}</span></p>`,
    ),
    p(`Total paid: $${Number(order.total).toFixed(2)}${order.discountCode ? ` (code ${esc(order.discountCode)}, ${order.discountPercent}% off)` : ''}`),
    button('/tickets', 'Open My tickets'),
  )

export const reminder = (name, event) =>
  mail(`Tomorrow: ${event.title}`, name, p('Your event starts in less than 24 hours. Have your QR code ready at the entrance.'), eventBox(event), button('/tickets', 'Open My tickets'))

export const eventCancelled = (name, event, count) =>
  mail(
    `Cancelled: ${event.title}`,
    name,
    p(`We’re sorry, this event was cancelled and your ${count === 1 ? 'ticket is' : `${count} tickets are`} no longer valid.`),
    eventBox(event),
    event.cancelReason ? p(`Reason: ${esc(event.cancelReason)}`) : '',
    button('/', 'Find another event'),
  )

export const placeAvailable = (entry, claimUntil) =>
  mail(
    `A ticket is available for ${entry.eventTitle}`,
    entry.userName,
    p(`A <strong>${esc(entry.ticketTypeName)}</strong> ticket for <strong>${esc(entry.eventTitle)}</strong> is available again, and you’re next on the waiting list.`),
    p(`Buy it before <strong>${esc(claimUntil)}</strong>. After that we notify the next person.`),
    button(`/events/${entry.eventId}`, 'Get the ticket'),
  )

export const eventReviewed = (name, event) =>
  event.status === 'approved'
    ? mail(`Approved: ${event.title}`, name, p('Your event was approved and is now live.'), eventBox(event), button(`/events/${event.id}`, 'View event'))
    : mail(
        `Not approved: ${event.title}`,
        name,
        p('Your event was not approved.'),
        p(`Reason: ${esc(event.rejectionReason)}`),
        p('You can edit it and send it for review again.'),
        button(`/organizer/events/${event.id}`, 'Edit event'),
      )
