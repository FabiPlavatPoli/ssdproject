import Icon from '../Icon'
import { POLICIES } from '../../data/admin'
import { card, sectionTitle } from '../ui'

export default function PoliciesPanel({ audit }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {POLICIES.map((p, i) => (
          <div
            key={p.title}
            className={`${card} p-5 space-y-2 animate-rise-in`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${p.iconClass}`}>
              <Icon name={p.icon} />
            </div>
            <h3 className={sectionTitle}>{p.title}</h3>
            <p className="text-[13px] leading-relaxed text-slate-500">{p.body}</p>
          </div>
        ))}
      </div>

      <div className={`${card} p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className={sectionTitle}>Audit log</h3>
          <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0">
            {audit.length} {audit.length === 1 ? 'action' : 'actions'}
          </span>
        </div>
        <div className="divide-y divide-surface-container max-h-96 overflow-y-auto">
          {audit.map((a) => (
            <div key={a.id} className="py-space-sm flex items-center justify-between gap-3 text-body-sm animate-rise-in">
              <div className="flex items-center gap-space-sm min-w-0">
                <Icon name={a.icon} className={`text-[18px] shrink-0 ${a.tone}`} />
                <span className="text-on-surface font-medium">{a.text}</span>
              </div>
              <span className="text-on-surface-variant font-medium shrink-0">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
