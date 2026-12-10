import { useState } from 'react'
import Modal from '../Modal'
import { btn } from '../ui'
import { ROLES } from '../../data/admin'

// Mount only while open so the choice resets each time.
export default function ChangeRoleModal({ user, onClose, onSave }) {
  const [role, setRole] = useState(user.role)

  return (
    <Modal open onClose={onClose}>
      <div className="space-y-space-md">
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface pr-8">Change role</h3>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Choose a role for <span className="font-bold text-on-surface">{user.name}</span> (
          <span className="text-on-surface">{user.email}</span>).
        </p>
        <fieldset className="space-y-space-sm">
          <legend className="font-label-md text-label-md font-semibold text-on-surface mb-space-sm">Role</legend>
          <div className="space-y-space-xs">
            {ROLES.map((r) => (
              <label
                key={r.id}
                className={`flex items-center gap-space-sm p-space-sm rounded-lg cursor-pointer transition-colors ring-1 ${
                  role === r.id ? 'bg-primary-fixed/40 ring-primary/40' : 'bg-surface-container-low hover:bg-surface-container ring-transparent'
                }`}
              >
                <input
                  className="accent-primary w-4 h-4 shrink-0"
                  name="role"
                  type="radio"
                  value={r.id}
                  checked={role === r.id}
                  onChange={() => setRole(r.id)}
                />
                <div>
                  <div className="font-label-md text-label-md font-semibold text-on-surface">{r.label}</div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{r.description}</div>
                </div>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex items-center justify-end gap-space-sm pt-space-sm">
          <button
            className={btn.secondary}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className={btn.primary}
            onClick={() => onSave(role)}
            disabled={role === user.role}
            type="button"
          >
            Save
          </button>
        </div>
      </div>
    </Modal>
  )
}
