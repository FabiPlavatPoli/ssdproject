import { useState } from 'react'
import Icon from '../Icon'
import OverflowMenu from '../OverflowMenu'
import { btnSm, card, sectionTitle } from '../ui'
import { authErrorMessage } from '../../auth/roles'
import { addTicketType, deleteTicketType, setTicketTypeActive, updateTicketType } from '../../services/ticketTypes'

const input =
  'w-full h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-w-0'
const label = 'block text-[11px] font-medium text-slate-500 mb-1'

const EMPTY = { name: '', price: '0', quantity: '', perOrderMax: '4', active: true }

function TypeForm({ initial, sold = 0, maxQuantity, onSave, onCancel }) {
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    const qty = Number(form.quantity)
    const perOrder = Number(form.perOrderMax)
    if (!form.name.trim()) return setError('Give the ticket type a name.')
    if (!Number.isInteger(qty) || qty < 1) return setError('Quantity must be a whole number of at least 1.')
    if (qty < sold) return setError(`${sold} already sold — quantity can't go below that.`)
    if (qty > maxQuantity) return setError(`Only ${maxQuantity} seats left in the event's capacity.`)
    if (!Number.isInteger(perOrder) || perOrder < 1 || perOrder > 20) return setError('Max per order must be between 1 and 20.')
    setSaving(true)
    try {
      await onSave(form)
    } catch (err) {
      setError(authErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="p-3 rounded-lg bg-slate-50 border border-slate-200 animate-tab-in">
      <div className="grid grid-cols-2 sm:grid-cols-[2fr_1fr_1fr_1fr] gap-2.5">
        <div className="col-span-2 sm:col-span-1">
          <label className={label}>Name</label>
          <input className={input} autoFocus maxLength={60} placeholder="e.g. Standard, VIP, Student" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className={label}>Price (USD)</label>
          <input className={input} type="number" min="0" step="0.01" value={form.price} onChange={set('price')} />
        </div>
        <div>
          <label className={label}>Quantity</label>
          <input className={input} type="number" min={Math.max(1, sold)} step="1" placeholder={`max ${maxQuantity}`} value={form.quantity} onChange={set('quantity')} />
        </div>
        <div>
          <label className={label}>Max per order</label>
          <input className={input} type="number" min="1" max="20" step="1" value={form.perOrderMax} onChange={set('perOrderMax')} />
        </div>
      </div>
      {error && <p className="mt-2 text-[12px] text-rose-600 animate-fade-in">{error}</p>}
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={btnSm.ghost} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className={btnSm.primary} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}

/** UC6: manage an event's ticket types and how its capacity is split between them. */
export default function TicketTypesPanel({ user, event, types, showToast, onConfirmDelete }) {
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const allocated = types.reduce((n, t) => n + t.quantity, 0)
  const remaining = event.capacity - allocated
  const pct = Math.min(100, Math.round((allocated / event.capacity) * 100))
  const over = allocated > event.capacity

  const run = async (fn, ok) => {
    try {
      await fn()
      if (ok) showToast(ok)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    }
  }

  return (
    <section className={`${card} p-4`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className={sectionTitle}>Ticket types</h2>
          <p className="text-[12px] text-slate-500">
            {allocated} of {event.capacity} seats allocated
            {over ? ' — more than the event capacity' : remaining > 0 ? ` · ${remaining} free` : ''}
          </p>
        </div>
        {!adding && (
          <button type="button" className={btnSm.secondary} onClick={() => (setAdding(true), setEditingId(null))} disabled={remaining <= 0}>
            <Icon name="add" className="text-[16px]" />
            Add type
          </button>
        )}
      </div>

      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-4">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${over ? 'bg-rose-500' : 'bg-primary-container'}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {adding && (
        <div className="mb-3">
          <TypeForm
            initial={{ ...EMPTY, price: String(event.price ?? 0), quantity: String(Math.max(1, remaining)) }}
            maxQuantity={Math.max(0, remaining)}
            onCancel={() => setAdding(false)}
            onSave={async (form) => {
              await addTicketType(user, event, form, types.length)
              setAdding(false)
              showToast(`“${form.name.trim()}” added.`)
            }}
          />
        </div>
      )}

      {types.length === 0 && !adding ? (
        <p className="text-[13px] text-slate-500 py-4 text-center">
          No ticket types yet — buyers get a single ticket at the base price.{' '}
          <button type="button" className="text-primary font-medium hover:underline" onClick={() => setAdding(true)}>
            Add one
          </button>
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {types.map((t) =>
            editingId === t.id ? (
              <li key={t.id} className="py-2">
                <TypeForm
                  initial={{ name: t.name, price: String(t.price), quantity: String(t.quantity), perOrderMax: String(t.perOrderMax), active: t.active }}
                  sold={t.sold ?? 0}
                  maxQuantity={remaining + t.quantity}
                  onCancel={() => setEditingId(null)}
                  onSave={async (form) => {
                    await updateTicketType(t.id, form)
                    setEditingId(null)
                    showToast('Ticket type saved.')
                  }}
                />
              </li>
            ) : (
              <li key={t.id} className={`py-3 flex items-center gap-3 animate-fade-in ${t.active ? '' : 'opacity-50'}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold text-slate-900 truncate">
                    {t.name} <span className="font-normal text-slate-400">· {t.price > 0 ? `$${t.price.toFixed(2)}` : 'Free'}</span>
                  </p>
                  <p className="text-[12px] text-slate-500">
                    {t.sold ?? 0}/{t.quantity} sold · max {t.perOrderMax} per order
                    {!t.active && ' · off sale'}
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-[12px] text-slate-600 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-primary"
                    checked={t.active}
                    onChange={(e) => run(() => setTicketTypeActive(t.id, e.target.checked), e.target.checked ? `${t.name} is on sale.` : `${t.name} is off sale.`)}
                  />
                  <span className="hidden sm:inline">On sale</span>
                </label>
                <OverflowMenu
                  label={`Actions for ${t.name}`}
                  items={[
                    { label: 'Edit', icon: 'edit', onClick: () => (setEditingId(t.id), setAdding(false)) },
                    ...((t.sold ?? 0) === 0
                      ? [
                          {
                            label: 'Delete',
                            icon: 'delete',
                            danger: true,
                            onClick: () =>
                              onConfirmDelete({
                                title: `Delete “${t.name}”?`,
                                body: 'Buyers will no longer see this ticket type.',
                                onConfirm: () => run(() => deleteTicketType(t.id), `“${t.name}” deleted.`),
                              }),
                          },
                        ]
                      : []),
                  ]}
                />
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}
