import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'

export default function WaitlistModal({ event, onClose, onConfirm }) {
  const [email, setEmail] = useState('alex.morgan@student.upb.ro')

  return (
    <Modal open={!!event} onClose={onClose}>
      <div className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center mb-space-sm">
        <Icon name="notifications_active" className="text-[20px]" />
      </div>
      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">
        Join the waitlist
      </h3>
      <p className="font-label-md text-label-md text-primary mb-space-sm">{event?.title}</p>
      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
        If someone cancels, we email the next person in line a link to claim the ticket within 15 minutes.
      </p>
      <div className="mb-space-md">
        <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Email</label>
        <input
          className="w-full px-3 py-2 bg-surface-container text-on-surface rounded-lg font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <button
        className="w-full py-2.5 bg-on-surface text-surface font-label-lg text-label-lg rounded-xl shadow-sm hover:opacity-90 transition-opacity"
        onClick={() => onConfirm(email)}
      >
        Join waitlist
      </button>
    </Modal>
  )
}
