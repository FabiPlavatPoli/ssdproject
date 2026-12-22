import { applyDiscount } from './pricing'

// No 0/O or 1/I/L, so a code can be read out or typed at the gate. 31^10 ≈ 8e14 combinations.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

function randomChars(n) {
  let out = ''
  while (out.length < n) {
    for (const byte of crypto.getRandomValues(new Uint8Array(n * 2))) {
      if (byte < 248 && out.length < n) out += ALPHABET[byte % 31] // 248 = 31 * 8, keeps it unbiased
    }
  }
  return out
}

/** Unique ticket id. It is the document id in `tickets` and exactly what the QR code contains. */
export const newTicketId = () => `TKT-${randomChars(5)}-${randomChars(5)}`

/** One ticket document. Event details are copied so the ticket stays readable if the event is removed. */
export const buildTicket = ({ orderId, user, event, type, discount, createdAt }) => ({
  orderId,
  userId: user.uid,
  holderName: user.name,
  holderEmail: user.email,
  eventId: event.id,
  eventTitle: event.title,
  eventStartsAt: event.startsAt,
  eventVenue: event.venue,
  eventPosterUrl: event.posterUrl ?? null,
  eventCategory: event.category,
  organizerId: event.organizerId,
  ticketTypeId: type.id,
  ticketTypeName: type.name,
  price: type.price,
  paid: applyDiscount(type.price, discount),
  status: 'valid', // valid | used | cancelled
  createdAt,
})
