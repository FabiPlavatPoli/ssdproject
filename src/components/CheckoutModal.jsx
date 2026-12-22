import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'
import { btn } from './ui'
import { money } from '../lib/pricing'
import { authErrorMessage } from '../auth/roles'

/** Mock checkout (UC2): review the order and "pay". Mount only while open. `onConfirm` places the order. */
export default function CheckoutModal({ event, cart, onClose, onConfirm }) {
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  const pay = async () => {
    setPaying(true)
    setError('')
    try {
      await onConfirm() // unmounts this modal on success
    } catch (err) {
      setError(authErrorMessage(err))
      setPaying(false)
    }
  }

  return (
    <Modal open onClose={paying ? () => {} : onClose}>
      <h3 className="text-[18px] font-bold text-slate-900 pr-8">Checkout</h3>
      <p className="text-[13px] text-slate-500 mt-0.5 mb-4">{event.title}</p>

      <dl className="rounded-lg border border-slate-200 p-3.5 flex flex-col gap-2 text-[13px]">
        {cart.lines.map((l) => (
          <div key={l.id} className="flex justify-between gap-4">
            <dt className="text-slate-600">
              {l.quantity} × {l.name}
            </dt>
            <dd className="font-medium text-slate-900">{money(l.price * l.quantity)}</dd>
          </div>
        ))}
        {cart.discount && (
          <div className="flex justify-between gap-4 text-tertiary">
            <dt>
              {cart.discount.code} ({cart.discount.percent}% off)
            </dt>
            <dd className="font-medium">-{money(cart.saved)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 pt-2.5 border-t border-slate-200 text-[15px] font-bold text-slate-900">
          <dt>Total</dt>
          <dd>{money(cart.total)}</dd>
        </div>
      </dl>

      <p className="text-[12px] text-slate-500 mt-3">Payment is simulated. You won’t be charged.</p>
      {error && (
        <p className="text-[13px] text-rose-600 mt-3 flex items-start gap-1.5" role="alert">
          <Icon name="error" className="text-[16px] mt-px" />
          {error}
        </p>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className={btn.secondary} onClick={onClose} disabled={paying}>
          Back
        </button>
        <button type="button" className={btn.primary} onClick={pay} disabled={paying}>
          {paying ? 'Placing order…' : cart.total === 0 ? 'Get tickets' : `Pay ${money(cart.total)}`}
        </button>
      </div>
    </Modal>
  )
}
