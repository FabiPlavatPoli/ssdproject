import { card } from './ui'

const TONE = { default: 'text-slate-900', danger: 'text-rose-600' }

/** Small metric tile used by Studio and Moderation. */
export default function StatCard({ label, value, sub, trend, tone = 'default', index = 0 }) {
  return (
    <div className={`${card} p-4 animate-rise-in`} style={{ animationDelay: `${index * 50}ms` }}>
      <p className="text-[12px] text-slate-500">{label}</p>
      <div className="mt-1 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
        <span key={value} className={`text-[22px] sm:text-[24px] font-bold tracking-tight inline-block animate-pop origin-left ${TONE[tone]}`}>
          {value}
        </span>
        {trend && <span className="text-[12px] font-semibold text-emerald-600">{trend}</span>}
        {sub && <span className="text-[12px] text-slate-400">{sub}</span>}
      </div>
    </div>
  )
}
