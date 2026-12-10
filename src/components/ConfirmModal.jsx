import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'
import { btn } from './ui'

/** Small "are you sure?" dialog. onConfirm may be async; the button shows progress while it runs. */
export default function ConfirmModal({ title, body, confirmLabel = 'Delete', danger = true, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={busy ? () => {} : onClose}>
      <div className="space-y-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${danger ? 'bg-rose-50 text-rose-600' : 'bg-primary-fixed text-primary'}`}>
          <Icon name={danger ? 'delete' : 'help'} className="text-[22px]" />
        </div>
        <div>
          <h3 className="font-headline text-[18px] font-bold text-slate-900 pr-8">{title}</h3>
          {body && <p className="text-[14px] text-slate-600 mt-1">{body}</p>}
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className={btn.secondary} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={danger ? btn.danger : btn.primary} onClick={confirm} disabled={busy} autoFocus>
            {busy && <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
