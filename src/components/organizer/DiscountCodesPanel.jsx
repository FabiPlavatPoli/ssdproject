import { useState } from 'react'
import Icon from '../Icon'
import { btnSm, card, sectionTitle } from '../ui'
import { authErrorMessage } from '../../auth/roles'
import {
  CODE_PATTERN,
  addDiscountCode,
  deleteDiscountCode,
  normalizeCode,
  setDiscountCodeActive,
} from '../../services/discountCodes'

const input =
  'h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-w-0'

const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time

/** UC6: discount codes for one event. */
export default function DiscountCodesPanel({ user, event, codes, showToast, onConfirmDelete }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ code: '', percent: '', maxUses: '', expires: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setError('')
  }

  const close = () => {
    setAdding(false)
    setForm({ code: '', percent: '', maxUses: '', expires: '' })
    setError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    const code = normalizeCode(form.code)
    const percent = Number(form.percent)
    if (!CODE_PATTERN.test(code)) return setError('Codes are 3–20 letters, numbers, - or _.')
    if (codes.some((c) => c.code === code)) return setError(`${code} already exists for this event.`)
    if (!Number.isInteger(percent) || percent < 1 || percent > 100) return setError('Discount must be a whole number from 1 to 100.')
    if (form.maxUses && (!Number.isInteger(Number(form.maxUses)) || Number(form.maxUses) < 1)) return setError('Usage limit must be a whole number.')
    setSaving(true)
    try {
      await addDiscountCode(user, event, form)
      showToast(`${code} created.`)
      close()
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (c) => {
    try {
      await setDiscountCodeActive(c.id, !c.active)
      showToast(c.active ? `${c.code} paused.` : `${c.code} is active again.`)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    }
  }

  return (
    <section className={`${card} p-4`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className={sectionTitle}>Discount codes</h2>
          <p className="text-[12px] text-slate-500">Buyers enter these at checkout.</p>
        </div>
        {!adding && (
          <button type="button" className={btnSm.secondary} onClick={() => setAdding(true)}>
            <Icon name="add" className="text-[16px]" />
            New code
          </button>
        )}
      </div>

      {adding && (
        <form onSubmit={submit} className="mb-3 p-3 rounded-lg bg-slate-50 border border-slate-200 animate-tab-in">
          <div className="grid grid-cols-[1fr_88px] sm:grid-cols-[1fr_96px_110px] gap-2">
            <input
              className={`${input} font-mono uppercase placeholder:normal-case placeholder:font-sans`}
              autoFocus
              maxLength={20}
              placeholder="Code, e.g. STUDENT20"
              value={form.code}
              onChange={set('code')}
            />
            <input className={input} type="number" min="1" max="100" placeholder="% off" value={form.percent} onChange={set('percent')} />
            <input
              className={`${input} col-span-2 sm:col-span-1`}
              type="number"
              min="1"
              placeholder="Limit (optional)"
              value={form.maxUses}
              onChange={set('maxUses')}
            />
            <label className="col-span-2 sm:col-span-3 flex items-center gap-2 text-[12px] text-slate-500">
              Expires after (optional)
              <input className={`${input} flex-1`} type="date" min={today()} value={form.expires} onChange={set('expires')} />
            </label>
          </div>
          {error && <p className="mt-2 text-[12px] text-rose-600 animate-fade-in">{error}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={close} className={btnSm.ghost} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={btnSm.primary} disabled={saving}>
              {saving ? 'Adding…' : 'Add code'}
            </button>
          </div>
        </form>
      )}

      {codes.length === 0 && !adding ? (
        <p className="text-[13px] text-slate-500 py-4 text-center">No discount codes yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {codes.map((c) => {
            const exhausted = c.maxUses != null && c.used >= c.maxUses
            const expired = !!c.expiresAt && c.expiresAt.toDate() <= new Date()
            return (
              <li key={c.id} className={`py-2.5 flex items-center gap-3 animate-rise-in ${c.active && !exhausted && !expired ? '' : 'opacity-50'}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px]">
                    <span className="font-mono font-semibold text-slate-900">{c.code}</span>{' '}
                    <span className="text-slate-500">· {c.percent}% off</span>
                  </p>
                  <p className="text-[12px] text-slate-400">
                    {c.used ?? 0}
                    {c.maxUses != null ? `/${c.maxUses}` : ''} used{!c.active ? ' · paused' : expired ? ' · expired' : exhausted ? ' · used up' : ''}
                    {c.expiresAt && !expired ? ` · until ${c.expiresAt.toDate().toLocaleDateString()}` : ''}
                  </p>
                </div>
                <button type="button" onClick={() => toggle(c)} className={btnSm.ghost}>
                  {c.active ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.code}`}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  onClick={() =>
                    onConfirmDelete({
                      title: `Delete ${c.code}?`,
                      body: 'Buyers will no longer be able to use this code.',
                      onConfirm: async () => {
                        try {
                          await deleteDiscountCode(c.id)
                          showToast(`${c.code} deleted.`)
                        } catch (err) {
                          showToast(authErrorMessage(err), 'error')
                        }
                      },
                    })
                  }
                >
                  <Icon name="delete" className="text-[18px]" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
