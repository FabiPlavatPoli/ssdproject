import { useState } from 'react'
import Page, { PageHeader } from '../components/Page'
import { Link } from 'react-router-dom'
import { TICKETS } from '../data/tickets'
import TicketCard from '../components/TicketCard'
import TicketQrModal from '../components/TicketQrModal'
import CancelTicketModal from '../components/CancelTicketModal'
import Toast from '../components/Toast'
import { useToast } from '../hooks/useToast'

const EXIT_MS = 300

export default function TicketsPage() {
  const [tickets, setTickets] = useState(TICKETS)
  const [leaving, setLeaving] = useState(() => new Set())
  const [qrFor, setQrFor] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [toast, showToast] = useToast()

  // Animate a ticket out, then remove it.
  const remove = (id) => {
    setLeaving((s) => new Set(s).add(id))
    setTimeout(() => {
      setTickets((list) => list.filter((t) => t.id !== id))
      setLeaving((s) => {
        const next = new Set(s)
        next.delete(id)
        return next
      })
    }, EXIT_MS)
  }

  const confirmCancel = () => {
    const ticket = cancelTarget
    setCancelTarget(null)
    remove(ticket.id)
    showToast(`Ticket for ${ticket.title} cancelled.`)
  }

  const leaveWaitlist = (ticket) => {
    remove(ticket.id)
    showToast(`You left the ${ticket.title} waitlist.`)
  }

  return (
    <Page>
      <PageHeader title="My tickets" meta={`${tickets.length} ${tickets.length === 1 ? 'item' : 'items'}`} />

      {tickets.length > 0 ? (
        <div className="flex flex-col gap-3">
          {tickets.map((ticket, i) => (
            <TicketCard
              key={ticket.id}
              index={i}
              ticket={ticket}
              leaving={leaving.has(ticket.id)}
              onViewQr={setQrFor}
              onCancel={setCancelTarget}
              onLeaveWaitlist={leaveWaitlist}
              showToast={showToast}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center animate-fade-in">
          <p className="text-[14px] font-semibold text-slate-800">No tickets yet</p>
          <p className="text-[13px] text-slate-500 mt-1">
            <Link to="/" className="text-primary font-medium hover:underline">
              Discover events
            </Link>{' '}
            to get your first pass.
          </p>
        </div>
      )}

      <TicketQrModal ticket={qrFor} onClose={() => setQrFor(null)} />
      <CancelTicketModal ticket={cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={confirmCancel} />
      <Toast {...toast} />
    </Page>
  )
}
