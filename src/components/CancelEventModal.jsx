import { useState } from 'react'
import Modal from './Modal'
import { btn } from './ui'
import { authErrorMessage } from '../auth/roles'

/** UC8 for organizers, and removing a live event for admins (`byAdmin`). Mount only while open. */
export default function CancelEventModal({ event, byAdmin = false, onClose, onConfirm }) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const verb = byAdmin ? 'Remove' : 'Cancel'

  const submit = async (e) => {
    e.preventDefault()
    if (!reason.trim()) return setError('Add a reason. Ticket holders will see it.')
    setBusy(true)
    try {
      await onConfirm(reason.trim())
    } catch (err) {
      setError(authErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={busy ? () => {} : onClose} maxWidth="max-w-lg">
      <form onSubmit={submit}>
        <h3 className="font-headline text-[18px] font-bold text-slate-900 pr-8">
          {verb} “{event.title}”?
        </h3>
        <p className="text-[14px] text-slate-600 mt-1">
          The event leaves Discover, every valid ticket is cancelled and ticket holders are emailed. This can’t be undone.
        </p>
        <label className="block text-[12px] font-medium text-slate-600 mt-4 mb-1" htmlFor="cancel-reason">
          Reason
        </label>
        <textarea
          id="cancel-reason"
          rows="3"
          maxLength={500}
          autoFocus
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            setError('')
          }}
          className="w-full p-3 rounded-lg bg-white border border-slate-200 text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        {error && (
          <p className="text-[13px] text-rose-600 mt-1" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 mt-4">
          <button type="button" className={btn.secondary} onClick={onClose} disabled={busy}>
            Keep event
          </button>
          <button type="submit" className={btn.danger} disabled={busy}>
            {busy ? 'Working…' : `${verb} event`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
