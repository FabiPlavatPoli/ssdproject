import { useEffect, useRef, useState } from 'react'
import Modal, { ModalFooter, ModalHeader } from '../Modal'
import { btn } from '../ui'
import Icon from '../Icon'
import { CATEGORIES } from '../../data/events'
import { authErrorMessage } from '../../auth/roles'

const fieldClass =
  'w-full h-10 px-3 rounded-lg bg-white border border-slate-200 text-on-surface text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary'
const labelClass = 'block text-[12px] font-medium text-slate-600 mb-1'
const CATEGORY_OPTIONS = CATEGORIES.filter((c) => c.id !== 'all')
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024 // compressed to well under 5 MB before upload

function storageMessage(err) {
  if (err?.code === 'storage/unauthorized') return 'Poster upload was refused. Check that you are signed in as an organizer.'
  if (err?.code === 'storage/unknown' || err?.code === 'storage/retry-limit-exceeded' || err?.code === 'storage/bucket-not-found')
    return 'Poster storage isn’t available yet. Try again without a poster, or ask the site admin to enable Firebase Storage.'
  return authErrorMessage(err)
}

/** The saved deadline, or '' when it is just the default (start of the event). */
function savedDeadline(event) {
  const value = event?.cancelUntil ? toLocalInput(event.cancelUntil.toDate()) : ''
  return value === event?.startsAt ? '' : value
}

/** Date → the local "YYYY-MM-DDTHH:MM" string a datetime-local input needs. */
const toLocalInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

/**
 * Create (UC5) or edit (UC5) an event. Mount only while open so the form resets each time.
 * `event` given → edit mode, prefilled.
 */
export default function EventFormModal({ event, onClose, onSubmit }) {
  const editing = !!event
  const [form, setForm] = useState(() => ({
    title: event?.title ?? '',
    category: event?.category ?? CATEGORY_OPTIONS[0].id,
    datetime: event?.startsAt ?? '',
    venue: event?.venue ?? '',
    city: event?.city ?? '',
    cancelUntil: savedDeadline(event),
    capacity: event?.capacity != null ? String(event.capacity) : '',
    price: event?.price != null ? String(event.price) : '0',
    description: event?.description ?? '',
  }))
  const [posterFile, setPosterFile] = useState(null)
  const [preview, setPreview] = useState(event?.posterUrl ?? null)
  const [removePoster, setRemovePoster] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef(null)

  // Revoke object URLs we create for previews.
  useEffect(() => () => preview?.startsWith('blob:') && URL.revokeObjectURL(preview), [preview])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setError('')
  }

  const pickPoster = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Posters must be an image (PNG, JPG or WebP).')
    if (file.size > MAX_ORIGINAL_BYTES) return setError('That image is too large. Use one under 15 MB.')
    setPosterFile(file)
    setRemovePoster(false)
    setPreview(URL.createObjectURL(file))
    setError('')
  }

  const clearPoster = () => {
    setPosterFile(null)
    setPreview(null)
    setRemovePoster(!!event?.posterUrl)
    if (fileInput.current) fileInput.current.value = ''
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!editing && new Date(form.datetime) <= new Date()) return setError('Pick a date in the future.')
    if (form.cancelUntil && form.cancelUntil > form.datetime) return setError('The cancellation deadline must be before the event starts.')
    if (Number(form.capacity) < 1) return setError('Capacity must be at least 1.')
    setSubmitting(true)
    try {
      await onSubmit({ ...form, posterFile, removePoster })
    } catch (err) {
      setError(storageMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={submitting ? () => {} : onClose} maxWidth="max-w-2xl" bare>
      <form onSubmit={submit}>
        <ModalHeader
          title={editing ? 'Edit event' : 'Create event'}
          subtitle={
            editing
              ? event.status === 'rejected'
                ? 'Saving sends the event back for review.'
                : 'Changes are visible as soon as you save.'
              : 'An admin reviews events before they go live.'
          }
          onClose={onClose}
          icon={
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Icon name={editing ? 'edit' : 'add_circle'} className="text-[22px]" />
            </div>
          }
        />
        <div className="p-space-lg space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Poster */}
          <div>
            <span className={labelClass}>Poster</span>
            {preview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9] animate-fade-in">
                <img src={preview} alt="Poster preview" className="w-full h-full object-cover" />
                <div className="absolute bottom-2 right-2 flex gap-2">
                  <button type="button" onClick={() => fileInput.current?.click()} className={`${btn.secondary} h-8 px-3 text-[12px]`}>
                    Replace
                  </button>
                  <button type="button" onClick={clearPoster} className={`${btn.secondary} h-8 px-3 text-[12px] hover:!text-rose-600`}>
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  pickPoster(e.dataTransfer.files?.[0])
                }}
                className="w-full p-6 rounded-xl border-2 border-dashed border-slate-200 hover:border-primary/50 hover:bg-primary-fixed/20 flex flex-col items-center justify-center text-center transition-colors"
              >
                <Icon name="add_photo_alternate" className="text-[32px] text-primary mb-1" />
                <span className="text-[13px] font-medium text-slate-800">Click or drop an image</span>
                <span className="text-[12px] text-slate-500 mt-0.5">PNG, JPG or WebP · 16:9 works best</span>
              </button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => pickPoster(e.target.files?.[0])}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="ev-title">Title</label>
            <input id="ev-title" className={fieldClass} placeholder="e.g. AI & Robotics Symposium" required maxLength={120} value={form.title} onChange={set('title')} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="ev-category">Category</label>
              <select id="ev-category" className={fieldClass} value={form.category} onChange={set('category')}>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="ev-date">Date and time</label>
              <input id="ev-date" className={fieldClass} type="datetime-local" required value={form.datetime} onChange={set('datetime')} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="ev-city">City</label>
              <input id="ev-city" className={fieldClass} placeholder="e.g. Timișoara" required maxLength={60} value={form.city} onChange={set('city')} />
            </div>
            <div>
              <label className={labelClass} htmlFor="ev-cancel">Cancellation deadline (optional)</label>
              <input id="ev-cancel" className={fieldClass} type="datetime-local" max={form.datetime} value={form.cancelUntil} onChange={set('cancelUntil')} />
              <p className="text-[11px] text-slate-400 mt-1">Leave empty to allow cancelling until the start.</p>
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="ev-venue">Venue</label>
            <input id="ev-venue" className={fieldClass} placeholder="e.g. Room 402, Engineering Wing" required maxLength={120} value={form.venue} onChange={set('venue')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="ev-capacity">Capacity</label>
              <input id="ev-capacity" className={fieldClass} type="number" min="1" max="100000" step="1" required placeholder="e.g. 120" value={form.capacity} onChange={set('capacity')} />
            </div>
            <div>
              <label className={labelClass} htmlFor="ev-price">{editing ? 'Base price (USD)' : 'Ticket price (USD)'}</label>
              <input id="ev-price" className={fieldClass} type="number" min="0" step="0.01" required value={form.price} onChange={set('price')} />
              <p className="text-[11px] text-slate-400 mt-1">
                {editing ? 'Ticket types override this.' : 'Use 0 for free. Add ticket types after creating.'}
              </p>
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="ev-desc">Description</label>
            <textarea
              id="ev-desc"
              className="w-full p-3 rounded-lg bg-white border border-slate-200 text-on-surface text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              placeholder="What's happening, who it's for, what to bring..."
              rows="3"
              maxLength={2000}
              value={form.description}
              onChange={set('description')}
            />
          </div>
          {error && (
            <p className="text-[13px] text-rose-600 flex items-start gap-1.5 animate-fade-in" role="alert">
              <Icon name="error" className="text-[16px] mt-px" />
              {error}
            </p>
          )}
        </div>
        <ModalFooter>
          <button className={btn.secondary} onClick={onClose} type="button" disabled={submitting}>
            Cancel
          </button>
          <button className={btn.primary} type="submit" disabled={submitting}>
            {submitting && <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />}
            {submitting ? (posterFile ? 'Uploading…' : 'Saving…') : editing ? 'Save changes' : 'Submit for review'}
          </button>
        </ModalFooter>
      </form>
    </Modal>
  )
}
