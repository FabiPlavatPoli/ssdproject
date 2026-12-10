import { useState } from 'react'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'speakers', label: 'Speakers' },
  { id: 'venue', label: 'Venue' },
]

const sectionLabel = 'text-[11px] font-medium uppercase tracking-wider text-outline'

function Speakers({ speakers }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {speakers.map((s) => (
        <div key={s.name} className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200">
          <img className="w-8 h-8 rounded-full object-cover shrink-0" alt={s.name} src={s.image} />
          <span className="text-[13px] font-semibold text-on-surface truncate">{s.name}</span>
        </div>
      ))}
    </div>
  )
}

function Empty({ children }) {
  return <p className="text-[13px] text-on-surface-variant">{children}</p>
}

export default function EventInfo({ event, details }) {
  const [tab, setTab] = useState('overview')
  const { agenda, speakers } = details

  return (
    <div className="lg:col-span-7 flex flex-col gap-space-lg">
      {/* Hero */}
      <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
        <div className="h-44 md:h-52 w-full overflow-hidden relative border-b border-slate-200">
          <img className="w-full h-full object-cover" alt={event.title} src={event.image} />
          <div className="absolute top-3 left-3 bg-white px-2.5 py-1 rounded border border-slate-200 text-[11px] font-semibold text-on-surface uppercase tracking-wide">
            {details.timeRange}
          </div>
        </div>
        <div className="p-space-lg flex flex-col gap-4">
          <h1 className="font-headline text-[22px] sm:text-[26px] font-bold text-on-surface tracking-tight leading-snug">{event.title}</h1>
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3 text-[13px]">
            {details.organizer ? (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded bg-surface-container flex items-center justify-center font-bold text-[11px] text-on-surface border border-slate-200">
                  {details.organizer.initials}
                </div>
                <span className="font-semibold text-on-surface truncate">{details.organizer.name}</span>
              </div>
            ) : (
              <span className="text-on-surface-variant">{details.venueFull}</span>
            )}
            <span className="text-on-surface-variant text-[12px] whitespace-nowrap shrink-0">{details.fullDate}</span>
          </div>
        </div>
      </div>

      {/* Quick facts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          ['Date and time', details.timeRange],
          ['Location', details.venue],
          ['Pass', 'Digital QR'],
        ].map(([label, value]) => (
          <div
            key={label}
            className="p-3 rounded-lg bg-white border border-slate-200 flex flex-col gap-0.5"
          >
            <span className={sectionLabel}>{label}</span>
            <span className="text-[13px] font-semibold text-on-surface truncate">{value}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="border border-slate-200 rounded-xl bg-white p-space-lg flex flex-col gap-5">
        <div className="flex items-center gap-4 border-b border-slate-200 pb-3 text-[13px]" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`relative pb-1 transition-colors ${
                tab === t.id ? 'font-semibold text-on-surface' : 'font-medium text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.label}
              {tab === t.id && (
                <span className="absolute left-0 right-0 -bottom-3 h-0.5 bg-primary rounded-full origin-left animate-underline-in" />
              )}
            </button>
          ))}
        </div>

        <div key={tab} className="flex flex-col gap-5 animate-tab-in" role="tabpanel">
        {tab === 'overview' && (
          <>
            {agenda.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {agenda.map((a) => (
                  <div
                    key={a.title}
                    className="p-3 rounded-lg border border-slate-200 bg-surface-container-low/50 flex items-center justify-between gap-2"
                  >
                    <span className="text-[13px] font-semibold text-on-surface">{a.title}</span>
                    <span className="text-[11px] font-medium text-outline">{a.time}</span>
                  </div>
                ))}
              </div>
            ) : details.description ? (
              <p className="text-[14px] leading-relaxed text-slate-700 whitespace-pre-line">{details.description}</p>
            ) : (
              <Empty>The agenda for this event hasn't been published yet.</Empty>
            )}
            {speakers.length > 0 && (
              <div className="flex flex-col gap-2.5 pt-1">
                <span className={sectionLabel}>Speakers</span>
                <Speakers speakers={speakers} />
              </div>
            )}
          </>
        )}

        {tab === 'speakers' &&
          (speakers.length > 0 ? <Speakers speakers={speakers} /> : <Empty>No speakers announced yet.</Empty>)}

        {tab === 'venue' && (
          <div className="flex flex-col gap-1">
            <span className={sectionLabel}>Location</span>
            <span className="text-[14px] font-semibold text-on-surface">{details.venue}</span>
            <span className="text-[13px] text-on-surface-variant">{details.venueFull}</span>
          </div>
        )}
        </div>
      </div>
    </div>
  )
}
