import { useEffect } from 'react'
import Icon from './Icon'

/**
 * Overlay dialog.
 * - variant "dialog" (default): centered card.
 * - variant "drawer": full-height panel sliding in from the right.
 * - variant "custom": no panel styling or animation at all — children draw their own surface.
 * - bare: skip the default padding and close button (for dialogs with their own header/footer).
 */
export default function Modal({ open, onClose, children, maxWidth = 'max-w-md', variant = 'dialog', bare = false }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const isDrawer = variant === 'drawer'
  const overlay = isDrawer ? 'flex justify-end' : 'flex items-center justify-center p-4'
  const isCustom = variant === 'custom'
  const panel = isCustom
    ? `${maxWidth} w-full relative`
    : isDrawer
      ? `bg-surface-container-lowest ${maxWidth} w-full h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-drawer-in`
      : `bg-surface-container-lowest ${maxWidth} w-full rounded-2xl shadow-2xl relative animate-dialog-in ${bare ? 'overflow-hidden' : 'p-space-lg'}`

  return (
    <div
      className={`fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm animate-fade-in ${overlay}`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={panel}
        onClick={(e) => e.stopPropagation()}
      >
        {!bare && !isDrawer && !isCustom && (
          <button
            className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface"
            onClick={onClose}
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        )}
        {children}
      </div>
    </div>
  )
}

/** Tinted header with icon, title, subtitle and close button, for bare dialogs and drawers. */
export function ModalHeader({ icon, title, subtitle, onClose }) {
  return (
    <div className="p-space-lg bg-surface-container-low flex items-center justify-between">
      <div className="flex items-center gap-space-sm">
        {icon}
        <div>
          <h3 className="font-headline-sm text-headline-sm text-on-surface">{title}</h3>
          {subtitle && <p className="font-body-sm text-body-sm text-on-surface-variant">{subtitle}</p>}
        </div>
      </div>
      <button
        className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
        onClick={onClose}
        aria-label="Close"
      >
        <Icon name="close" />
      </button>
    </div>
  )
}

export function ModalFooter({ children }) {
  return <div className="p-space-lg bg-surface-container-low flex items-center justify-end gap-space-sm">{children}</div>
}
