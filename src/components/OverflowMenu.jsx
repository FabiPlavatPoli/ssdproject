import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

/** "⋯" button with a small dropdown. items: [{ label, icon, onClick, danger? }] */
export default function OverflowMenu({ items, label = 'More actions' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 ${
          open ? 'bg-slate-100 text-slate-900' : ''
        }`}
      >
        <Icon name="more_horiz" className="text-[20px]" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1 z-20 w-48 bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-200/60 p-1 origin-top-right animate-dialog-in"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                item.onClick()
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-left ${
                item.danger ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon name={item.icon} className={`text-[18px] ${item.danger ? '' : 'text-slate-400'}`} />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
