import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'

export default function CheckoutModal({ event, onClose, onConfirm }) {
  const [code, setCode] = useState('')

  return (
    <Modal open={!!event} onClose={onClose}>
      <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md mb-2">
        <Icon name="airplane_ticket" className="text-[18px]" />
        <span>Checkout</span>
      </div>
      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs">
        {event?.title ?? 'Event Pass'}
      </h3>
      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
        Your QR pass is ready as soon as you check out.
      </p>
      <div className="bg-surface-container-low rounded-lg p-space-sm mb-space-md">
        <div className="flex justify-between items-center mb-1 font-body-sm text-body-sm">
          <span className="text-on-surface-variant">Ticket</span>
          <span className="font-bold text-on-surface">Standard Pass</span>
        </div>
        <div className="flex justify-between items-center font-body-sm text-body-sm">
          <span className="text-on-surface-variant">Price</span>
          <span className="font-bold text-primary text-headline-sm">
            {event && (event.price === 0 ? 'Free Pass' : `$${event.price.toFixed(2)}`)}
          </span>
        </div>
      </div>
      <div className="mb-space-md">
        <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
          Discount code
        </label>
        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 bg-surface-container text-on-surface rounded-lg font-body-sm text-body-sm uppercase focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="e.g. POLI_STUDENT_25"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button className="px-3 py-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm rounded-lg">
            Apply
          </button>
        </div>
      </div>
      <button
        className="w-full py-3 bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-label-lg text-label-lg rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
        onClick={onConfirm}
      >
        <Icon name="lock" className="text-[18px]" />
        <span>Pay and get pass</span>
      </button>
    </Modal>
  )
}
