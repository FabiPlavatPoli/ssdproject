import { useState } from 'react'
import Modal from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'

// Mount only while open so the form resets each time.
export default function JoinWaitlistModal({ tier, ahead, onClose, onConfirm }) {
  const [email, setEmail] = useState('')
  const [sms, setSms] = useState(true)
  const position = ahead + 1

  const submit = (e) => {
    e.preventDefault()
    onConfirm({ email, sms, position })
  }

  return (
    <Modal open onClose={onClose}>
      <div className="flex flex-col gap-space-lg">
        <div className="flex items-center gap-space-sm pr-8">
          <div className="w-10 h-10 rounded-full bg-surface-container text-secondary flex items-center justify-center shrink-0">
            <Icon name="hourglass_top" className="text-[24px]" />
          </div>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Join the waitlist</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{tier.name}</p>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs text-body-sm font-body-sm text-on-surface-variant">
          <p className="text-on-surface font-semibold">How it works</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              {ahead === 0
                ? 'Nobody is waiting yet — you would be first in line.'
                : `${ahead} ${ahead === 1 ? 'person is' : 'people are'} currently waiting ahead of you.`}
            </li>
            <li>As soon as an attendee cancels their pass, you'll receive a push notification and email.</li>
            <li>
              You will have exactly <strong>24 hours</strong> to claim and purchase the ticket before it passes to the next
              person.
            </li>
          </ul>
        </div>

        <form className="flex flex-col gap-space-md" onSubmit={submit}>
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="wl-email">
              Email
            </label>
            <input
              id="wl-email"
              type="email"
              required
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-label-md text-label-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="wl-notify"
              type="checkbox"
              className="w-4 h-4 rounded accent-primary"
              checked={sms}
              onChange={(e) => setSms(e.target.checked)}
            />
            <label className="font-body-sm text-body-sm text-on-surface-variant" htmlFor="wl-notify">
              Also text me when a spot opens
            </label>
          </div>
          <div className="flex items-center justify-end gap-space-sm pt-space-xs">
            <button className={btn.secondary} onClick={onClose} type="button">
              Cancel
            </button>
            <button className={btn.primary} type="submit">
              Join waitlist (#{position})
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
