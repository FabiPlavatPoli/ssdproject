import Icon from '../Icon'

const RESULT = {
  admitted: { label: 'Admitted', dot: 'bg-emerald-500' },
  duplicate: { label: 'Duplicate', dot: 'bg-amber-500' },
  cancelled: { label: 'Cancelled', dot: 'bg-rose-500' },
  wrongevent: { label: 'Other event', dot: 'bg-rose-500' },
  notfound: { label: 'Unknown', dot: 'bg-rose-500' },
}

function exportCsv(items) {
  const rows = [['Time', 'Name', 'Tier', 'Result'], ...items.map((a) => [a.time, a.name, a.tier, RESULT[a.result].label])]
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'check-in-log.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function CheckInActivity({ items }) {
  return (
    <section className="rounded-xl bg-white border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-[14px] font-semibold text-slate-900">Recent</h3>
        <button
          type="button"
          onClick={() => exportCsv(items)}
          aria-label="Export log as CSV"
          title="Export log"
          className="w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
        >
          <Icon name="download" className="text-[18px]" />
        </button>
      </div>
      <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
        {items.map((a) => {
          const r = RESULT[a.result]
          return (
            <li key={a.id} className="py-2 flex items-center gap-2.5 text-[13px] animate-rise-in">
              <span className={`w-2 h-2 rounded-full shrink-0 ${r.dot}`} title={r.label} />
              <span className="flex-1 min-w-0 truncate text-slate-800">{a.name}</span>
              <span className="text-[12px] text-slate-400 shrink-0">{a.time}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
