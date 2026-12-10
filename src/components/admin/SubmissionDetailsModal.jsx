import Modal from '../Modal'
import { btn } from '../ui'

const label = 'font-label-sm text-label-sm text-on-surface-variant uppercase'

export default function SubmissionDetailsModal({ submission: s, onClose }) {
  if (!s) return null
  return (
    <Modal open onClose={onClose} maxWidth="max-w-xl">
      <div className="space-y-space-md">
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface pr-8">{s.title}</h3>
        {s.flag && (
          <div className="p-space-sm rounded-lg bg-error-container/40 text-on-error-container font-body-sm text-body-sm">
            Flagged: {s.flag.detail}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm font-body-md text-body-md">
          <div>
            <span className={label}>Organizer</span>
            <p className="font-semibold text-on-surface">{s.organizer}</p>
          </div>
          <div>
            <span className={label}>Venue and date</span>
            <p className="text-on-surface">
              {s.venue} · {s.date}
            </p>
          </div>
          <div>
            <span className={label}>Capacity</span>
            <p className="text-on-surface">{s.seats} attendees max</p>
          </div>
          <div>
            <span className={label}>Price</span>
            <p className="text-on-surface">{s.pricing}</p>
          </div>
        </div>
        <div>
          <span className={label}>Description</span>
          <p className="mt-1 p-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md">{s.description}</p>
        </div>
        <div className="flex justify-end pt-space-sm">
          <button
            className={btn.secondary}
            onClick={onClose}
            type="button"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  )
}
