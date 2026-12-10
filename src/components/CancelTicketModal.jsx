import Modal from './Modal'
import { btn } from './ui'
import Icon from './Icon'

export default function CancelTicketModal({ ticket, onClose, onConfirm }) {
  return (
    <Modal open={!!ticket} onClose={onClose} maxWidth="max-w-lg">
      <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0 mb-space-sm">
        <Icon name="cancel" className="text-[24px]" />
      </div>
      <h3 className="font-headline-md text-headline-md text-on-surface">Cancel this ticket?</h3>
      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
        Are you sure you want to cancel pass{' '}
        <span className="font-mono font-semibold text-primary">#{ticket?.id}</span> for{' '}
        <strong className="text-on-surface">{ticket?.title}</strong>?
      </p>
      <div className="mt-space-md p-space-sm bg-surface-container-low rounded-xl">
        <div className="flex items-start gap-space-xs text-on-surface-variant">
          <Icon name="info" className="text-secondary text-[18px] shrink-0 mt-0.5" />
          <span className="font-body-sm text-body-sm">
            Cancellation is free. Your spot goes to the next person on the waitlist.
          </span>
        </div>
      </div>
      <div className="mt-space-lg flex items-center justify-end gap-space-sm">
        <button
          type="button"
          onClick={onClose}
          className={btn.secondary}
        >
          Keep ticket
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={btn.danger}
        >
          <Icon name="delete" className="text-[18px]" />
          Cancel ticket
        </button>
      </div>
    </Modal>
  )
}
