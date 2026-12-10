import { PAGE_WIDTH } from './ui'

/** Standard page wrapper: same width, side padding and vertical rhythm on every page. */
export default function Page({ children, className = '' }) {
  return <div className={`${PAGE_WIDTH} py-8 w-full ${className}`}>{children}</div>
}

/** Standard page title row: title (+ optional meta text) on the left, actions on the right. */
export function PageHeader({ title, meta, actions }) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6 min-h-9">
      <div className="flex items-baseline gap-3 min-w-0">
        <h1 className="font-headline text-[22px] font-bold text-slate-900 tracking-tight truncate">{title}</h1>
        {meta != null && <span className="text-[13px] text-slate-400 font-medium shrink-0">{meta}</span>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  )
}
