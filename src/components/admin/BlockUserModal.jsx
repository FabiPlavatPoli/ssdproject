import Modal from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'

export default function BlockUserModal({ user, onClose, onConfirm }) {
  if (!user) return null
  return (
    <Modal open onClose={onClose}>
      <div className="space-y-space-md">
        <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center">
          <Icon name="block" className="text-[22px]" />
        </div>
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Block {user.name}?</h3>
        <p className="font-body-md text-body-md text-on-surface-variant">
          They will not be able to log in or redeem tickets until unblocked.
        </p>
        <div className="flex items-center justify-end gap-space-sm pt-space-sm">
          <button
            className={btn.secondary}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className={btn.danger}
            onClick={onConfirm}
            type="button"
            autoFocus
          >
            Block
          </button>
        </div>
      </div>
    </Modal>
  )
}
