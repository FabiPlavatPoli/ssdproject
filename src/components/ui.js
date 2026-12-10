// Shared visual tokens so every page uses the same building blocks.
// Copy rules: sentence case for headings, labels and buttons ("Create event", not "Create Event").

export const PAGE_WIDTH = 'max-w-6xl mx-auto px-6'

export const card = 'bg-white rounded-xl border border-slate-200'

const btnBase =
  'h-9 px-4 rounded-lg text-[13px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed'
export const btn = {
  primary: `${btnBase} bg-primary text-white hover:bg-on-primary-fixed-variant shadow-sm`,
  secondary: `${btnBase} bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900`,
  danger: `${btnBase} bg-rose-600 text-white hover:bg-rose-700 shadow-sm`,
  ghost: `${btnBase} text-slate-600 hover:bg-slate-100 hover:text-slate-900`,
}
// Compact variant for buttons inside cards and rows.
export const btnSm = Object.fromEntries(
  Object.entries(btn).map(([k, v]) => [k, v.replace('h-9 px-4 rounded-lg text-[13px]', 'h-8 px-3 rounded-lg text-[12px]')]),
)

/** Filter / tab pill, identical everywhere (categories, admin tabs, role filters...). */
export const pill = (active) =>
  `px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap border transition-colors ${
    active ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300'
  }`

export const sectionTitle = 'text-[15px] font-semibold text-slate-900'
export const searchInput =
  'w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-slate-200 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary transition-colors'
