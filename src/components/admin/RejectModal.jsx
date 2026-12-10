import { useState } from 'react'
import Modal from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'
import { REJECT_PRESETS } from '../../data/admin'

// Mount only while open so the reason resets each time.
export default function RejectModal({ submission: s, onClose, onConfirm }) {
  const [reason, setReason] = useState(s.flag?.suggestedReason ?? '')
  const [error, setError] = useState(false)

  const submit = () => {
    if (!reason.trim()) {
      setError(true)
      return
    }
    onConfirm(reason.trim())
  }

  return (
    <Modal open onClose={onClose} maxWidth="max-w-lg">
      <div className="space-y-space-md">
        <div className="flex items-center gap-space-sm text-error pr-8">
          <Icon name="report" className="text-[24px]" />
          <h3 className="font-headline-sm text-headline-sm font-bold">Reject submission</h3>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          You are rejecting <span className="font-bold text-on-surface">{s.title}</span> submitted by{' '}
          <span className="font-semibold text-on-surface">{s.organizer}</span>. They'll get an email with your reason.
        </p>
        <div className="space-y-space-xs">
          <label className="font-label-md text-label-md font-semibold text-on-surface" htmlFor="reject-reason">
            Reason (sent to the organizer)
          </label>
          <textarea
            id="reject-reason"
            rows="4"
            autoFocus
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              setError(false)
            }}
            placeholder="State policy violations, missing safety permits, or capacity discrepancies..."
            className={`w-full p-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 shadow-inner ${
              error ? 'ring-2 ring-error focus:ring-error' : 'focus:ring-primary'
            }`}
          />
          {error && <p className="text-error font-body-sm text-body-sm animate-fade-in">Please provide a reason for the organizer.</p>}
        </div>
        <div className="space-y-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant">Common reasons</span>
          <div className="flex flex-wrap gap-1">
            {REJECT_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setReason(p.reason)
                  setError(false)
                }}
                className={`px-2 py-1 rounded font-label-sm text-label-sm transition-colors ${
                  reason === p.reason ? 'bg-primary-fixed text-primary' : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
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
            onClick={submit}
            type="button"
          >
            <Icon name="send" className="text-[18px]" />
            <span>Send rejection</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
