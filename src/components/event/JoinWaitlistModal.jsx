import { useState } from 'react'
import Modal from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'

/** Mount only while open. */
export default function JoinWaitlistModal({ tier, email, onClose, onConfirm }) {
  const [saving, setSaving] = useState(false)

  const join = () => {
    setSaving(true)
    onConfirm()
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

        <ul className="p-space-md pl-8 rounded-xl bg-surface-container-low list-disc space-y-1 text-body-sm font-body-sm text-on-surface-variant">
          <li>People are notified in the order they joined, one for each ticket that is freed.</li>
          <li>
            We’ll email <strong className="text-on-surface">{email}</strong> when it’s your turn.
          </li>
          <li>
            You then have <strong className="text-on-surface">24 hours</strong> to buy the ticket before the next person is notified.
          </li>
        </ul>

        <div className="flex items-center justify-end gap-space-sm">
          <button className={btn.secondary} onClick={onClose} type="button" disabled={saving}>
            Cancel
          </button>
          <button className={btn.primary} onClick={join} type="button" disabled={saving}>
            {saving ? 'Joining…' : 'Join waitlist'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
