import { useState } from 'react'
import Icon from '../Icon'
import { money, priceOrder } from '../../lib/pricing'
import { MAX_TICKETS_PER_ORDER, findDiscount } from '../../services/orders'
import { authErrorMessage } from '../../auth/roles'

function Stepper({ value, onChange, max, label }) {
  const btn = 'w-6 h-6 rounded flex items-center justify-center text-[13px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed'
  return (
    <div className="inline-flex items-center gap-2 border border-slate-200 rounded p-0.5">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        className={`${btn} text-on-surface hover:bg-surface-container`}
        onClick={() => onChange(value - 1)}
        disabled={value <= 0}
      >
        −
      </button>
      <span key={value} className="w-5 text-center text-[12px] font-bold text-on-surface animate-pop" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        className={`${btn} ${value > 0 ? 'bg-primary text-white' : 'text-on-surface hover:bg-surface-container'}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
      >
        +
      </button>
    </div>
  )
}

/** Ticket picker. `tiers` is live, so availability and prices can change while the user is choosing. */
export default function TicketPanel({ eventId, tiers, started, signedIn, waitingFor, onCheckout, onJoinWaitlist }) {
  const available = started ? [] : tiers.filter((t) => !t.soldOut)
  const soldOut = started ? [] : tiers.filter((t) => t.soldOut)

  const [qty, setQty] = useState({})
  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState(null) // { code, percent }
  const [promoError, setPromoError] = useState('')
  const [checking, setChecking] = useState(false)

  // Capped by what is left right now, in case someone else bought in the meantime.
  const quantityOf = (t) => Math.min(qty[t.id] ?? 0, t.max)
  const lines = available.map((t) => ({ id: t.id, name: t.name, price: t.price, quantity: quantityOf(t) })).filter((l) => l.quantity > 0)
  const { count, subtotal, discount, total } = priceOrder(lines, promo)
  const room = MAX_TICKETS_PER_ORDER - count

  const applyPromo = async () => {
    setPromo(null)
    setPromoError('')
    if (!promoInput.trim()) return
    if (!signedIn) return setPromoError('Sign in to use a discount code.')
    setChecking(true)
    try {
      setPromo(await findDiscount(eventId, promoInput))
    } catch (err) {
      setPromoError(authErrorMessage(err))
    } finally {
      setChecking(false)
    }
  }

  const checkout = () =>
    onCheckout({ lines, quantities: Object.fromEntries(lines.map((l) => [l.id, l.quantity])), discount: promo, saved: discount, total })

  const ctaLabel =
    count === 0 ? 'Select at least 1 ticket' : !signedIn ? 'Sign in to continue' : total === 0 ? 'Get free pass' : `Checkout · ${money(total)}`

  return (
    <div className="lg:col-span-5 flex flex-col gap-space-lg lg:sticky lg:top-20">
      <div className="rounded-xl bg-white border border-slate-200 p-space-lg flex flex-col gap-5">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-[15px] font-semibold text-slate-900">Tickets</h2>
        </div>

        {(started || tiers.length === 0) && (
          <p className="text-[13px] text-slate-500">
            {started ? 'This event has started, so tickets are no longer on sale.' : 'Tickets aren’t on sale yet. Check back soon.'}
          </p>
        )}

        <div className="flex flex-col gap-2.5 empty:hidden">
          {available.map((t) => {
            const selected = quantityOf(t) > 0
            return (
              <div
                key={t.id}
                className={`p-3.5 rounded-lg bg-white transition-all duration-200 flex flex-col gap-2.5 border-2 ${
                  selected ? 'border-primary shadow-md shadow-primary/10' : 'border-slate-200 hover:border-outline-variant/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-bold text-on-surface">{t.name}</span>
                                      </div>
                  <div className="text-right shrink-0">
                    <div className="text-[15px] font-bold text-on-surface">{t.price === 0 ? 'Free' : money(t.price)}</div>
                    {t.price > 0 && <div className="text-[10px] text-outline">USD</div>}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                  <Stepper
                    label={t.name}
                    value={quantityOf(t)}
                    max={Math.min(t.max, quantityOf(t) + room)}
                    onChange={(v) => setQty((q) => ({ ...q, [t.id]: v }))}
                  />
                  <span className="text-[11px] text-outline">{t.left} left · max {t.max} per order</span>
                </div>
              </div>
            )
          })}

          {soldOut.map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-lg border border-dashed border-outline-variant/40 bg-surface-container-low/40 flex items-center justify-between text-[12px]"
            >
              <span className="line-through text-outline font-medium opacity-80">
                {t.name} ({t.price === 0 ? 'Free' : money(t.price)}) · Sold out
              </span>
              {waitingFor.has(t.id) ? (
                <span className="text-[11px] font-semibold text-amber-700">On the waitlist</span>
              ) : (
                <button
                  className="text-[11px] font-semibold text-primary hover:underline"
                  onClick={() => onJoinWaitlist(t)}
                  type="button"
                >
                  Join waitlist
                </button>
              )}
            </div>
          ))}
        </div>

        {available.length > 0 && (
          <>
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center gap-2">
                <input
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-on-surface text-[12px] uppercase placeholder:normal-case focus:outline-none focus:border-primary"
                  placeholder="Discount code"
                  aria-label="Discount code"
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value)
                    setPromo(null)
                    setPromoError('')
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && applyPromo()}
                />
                <button
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-surface-container hover:bg-surface-container-high text-on-surface text-[12px] font-medium transition-colors shrink-0"
                  onClick={applyPromo}
                  disabled={checking}
                  type="button"
                >
                  {checking ? 'Checking…' : promo ? 'Applied' : 'Apply'}
                </button>
              </div>
              {promo && (
                <div className="flex items-center justify-between text-tertiary text-[11px] px-0.5 animate-fade-in">
                  <span>
                    Code <strong>{promo.code}</strong> applied ({promo.percent}% off)
                  </span>
                  <span className="font-semibold">-{money(discount)}</span>
                </div>
              )}
              {promoError && <div className="text-error text-[11px] px-0.5 animate-fade-in">{promoError}</div>}
            </div>

            <div className="rounded-lg border border-slate-200 p-3.5 flex flex-col gap-2 text-[13px]">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>Subtotal ({count === 1 ? '1 ticket' : `${count} tickets`})</span>
                <span className="text-on-surface font-medium">{money(subtotal)}</span>
              </div>
              {promo && (
                <div className="flex items-center justify-between text-tertiary animate-fade-in">
                  <span>Discount</span>
                  <span className="font-medium">-{money(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>Service fee</span>
                <span className="text-tertiary font-medium">Free</span>
              </div>
              <div className="pt-2.5 mt-0.5 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-[14px] font-bold text-on-surface">Total</span>
                <span key={total} className="text-[20px] font-bold text-on-surface tracking-tight inline-block animate-pop">
                  {money(total)}
                </span>
              </div>
            </div>

            <button
              className="w-full h-11 rounded-lg bg-on-surface hover:bg-primary text-white font-medium text-[13px] tracking-wide transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-on-surface"
              onClick={checkout}
              disabled={count === 0}
              type="button"
            >
              <Icon name="lock" className="text-[16px]" />
              <span>{ctaLabel}</span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}
