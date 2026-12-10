import { useMemo, useState } from 'react'
import Icon from '../Icon'
import { PROMO_CODES } from '../../data/events'

const money = (n) => `$${n.toFixed(2)}`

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

export default function TicketPanel({ tiers, onCheckout, onJoinWaitlist }) {
  const available = tiers.filter((t) => !t.soldOut)
  const soldOut = tiers.filter((t) => t.soldOut)

  const [qty, setQty] = useState(() => Object.fromEntries(available.map((t, i) => [t.id, i === 0 ? 1 : 0])))
  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState(null) // { code, rate }
  const [promoError, setPromoError] = useState('')

  const { count, subtotal, discount, total } = useMemo(() => {
    const count = available.reduce((n, t) => n + (qty[t.id] ?? 0), 0)
    const subtotal = available.reduce((sum, t) => sum + (qty[t.id] ?? 0) * t.price, 0)
    const discount = promo ? subtotal * promo.rate : 0
    return { count, subtotal, discount, total: Math.max(0, subtotal - discount) }
  }, [available, qty, promo])

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase()
    if (!code) {
      setPromo(null)
      setPromoError('')
      return
    }
    if (PROMO_CODES[code]) {
      setPromo({ code, rate: PROMO_CODES[code] })
      setPromoError('')
    } else {
      setPromo(null)
      setPromoError(`“${code}” isn't a valid promo code.`)
    }
  }

  const ctaLabel = count === 0 ? 'Select at least 1 ticket' : total === 0 ? 'Get free pass' : `Pay ${money(total)}`

  return (
    <div className="lg:col-span-5 flex flex-col gap-space-lg lg:sticky lg:top-20">
      <div className="rounded-xl bg-white border border-slate-200 p-space-lg flex flex-col gap-5">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-[15px] font-semibold text-slate-900">Tickets</h2>
        </div>

        <div className="flex flex-col gap-2.5">
          {available.map((t) => {
            const selected = (qty[t.id] ?? 0) > 0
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
                    {t.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface text-[10px] font-semibold uppercase">
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[15px] font-bold text-on-surface">{t.price === 0 ? 'Free' : `$${t.price}`}</div>
                    {t.price > 0 && <div className="text-[10px] text-outline">USD</div>}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                  <Stepper
                    label={t.name}
                    value={qty[t.id] ?? 0}
                    max={t.max}
                    onChange={(v) => setQty((q) => ({ ...q, [t.id]: v }))}
                  />
                  <span className="text-[11px] text-outline">Max {t.max} per order</span>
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
                {t.name} ({t.price === 0 ? 'Free' : `$${t.price}`}) — Sold Out
              </span>
              <button
                className="text-[11px] font-semibold text-primary hover:underline"
                onClick={() => onJoinWaitlist(t)}
                type="button"
              >
                Waitlist
              </button>
            </div>
          ))}
        </div>

        {available.length > 0 && (
          <>
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center gap-2">
                <input
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-on-surface text-[12px] uppercase placeholder:normal-case focus:outline-none focus:border-primary"
                  placeholder="Promo code"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyPromo()}
                />
                <button
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-surface-container hover:bg-surface-container-high text-on-surface text-[12px] font-medium transition-colors shrink-0"
                  onClick={applyPromo}
                  type="button"
                >
                  {promo && promo.code === promoInput.trim().toUpperCase() ? 'Applied' : 'Apply'}
                </button>
              </div>
              {promo && (
                <div className="flex items-center justify-between text-tertiary text-[11px] px-0.5 animate-fade-in">
                  <span>
                    Code <strong>{promo.code}</strong> applied ({Math.round(promo.rate * 100)}% off)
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
              onClick={() => onCheckout({ count, total })}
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
