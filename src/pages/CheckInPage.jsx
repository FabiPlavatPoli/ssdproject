import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Page, { PageHeader } from '../components/Page'
import { btn } from '../components/ui'
import { useAuth } from '../auth/useAuth'
import { authErrorMessage } from '../auth/roles'
import { useQrScanner } from '../hooks/useQrScanner'
import { useToast } from '../hooks/useToast'
import { clock, recentCheckIns } from '../lib/eventStats'
import { playError, playSuccess, playWarning, unlockAudio } from '../lib/sound'
import { checkIn } from '../services/checkin'
import { formatStart, watchApprovedEvents, watchMyEvents } from '../services/events'
import { watchEventTickets } from '../services/tickets'
import Toast from '../components/Toast'
import ScannerView from '../components/checkin/ScannerView'
import ScanResult from '../components/checkin/ScanResult'
import CheckInActivity from '../components/checkin/CheckInActivity'

const SOUND = { admitted: playSuccess, duplicate: playWarning }

/** The event starting closest to now is most likely the one at the gate. */
const closest = (events) =>
  events.reduce((best, e) => {
    const gap = Math.abs(new Date(e.startsAt) - Date.now())
    return !best || gap < best.gap ? { id: e.id, gap } : best
  }, null)?.id

/** UC10: scan or type tickets. Organizers see their own live events, admins see all of them. */
export default function CheckInPage() {
  const { user } = useAuth()
  const isAdmin = user.role === 'admin'
  const [params, setParams] = useSearchParams()
  const [events, setEvents] = useState(null) // null = loading
  const [tickets, setTickets] = useState([])
  const [rejected, setRejected] = useState([]) // refused scans on this device
  const [result, setResult] = useState(null)
  const [checking, setChecking] = useState(false)
  const [manual, setManual] = useState('')
  const [audioOn, setAudioOn] = useState(true)
  const [toast, showToast] = useToast()
  const seq = useRef(0)
  const busy = useRef(false) // the camera can decode the same code again before React re-renders

  useEffect(() => {
    const show = (list) => setEvents(list.filter((e) => e.status === 'approved'))
    const fail = (err) => {
      setEvents([])
      showToast(authErrorMessage(err), 'error')
    }
    return isAdmin ? watchApprovedEvents(show, fail) : watchMyEvents(user.uid, show, fail)
  }, [isAdmin, user.uid, showToast])

  const suggested = useMemo(() => closest(events ?? []), [events])
  const wanted = params.get('event')
  const event = events?.find((e) => e.id === wanted) ?? events?.find((e) => e.id === suggested) ?? null
  const eventId = event?.id
  const organizerId = event?.organizerId

  useEffect(() => {
    if (!eventId) return
    return watchEventTickets({ id: eventId, organizerId }, setTickets, (err) => showToast(authErrorMessage(err), 'error'))
  }, [eventId, organizerId, showToast])

  const validate = useCallback(
    async (raw) => {
      if (busy.current || !eventId || !raw.trim()) return
      busy.current = true
      setChecking(true)
      try {
        const outcome = await checkIn(user, eventId, raw)
        const id = ++seq.current
        setResult({ id, ...outcome })
        if (outcome.kind !== 'admitted')
          setRejected((list) => [
            { id: `r${id}`, eventId, at: new Date(), name: outcome.ticket?.holderName ?? 'Unknown code', tier: outcome.ticket?.ticketTypeName ?? outcome.code, result: outcome.kind },
            ...list,
          ])
        if (audioOn) (SOUND[outcome.kind] ?? playError)()
      } catch (err) {
        // Nothing was recorded (for example the connection dropped), so the ticket can be scanned again.
        showToast(`Not checked in. ${authErrorMessage(err)}`, 'error')
        if (audioOn) playError()
      } finally {
        busy.current = false
        setChecking(false)
      }
    },
    [user, eventId, audioOn, showToast],
  )

  // Scanning pauses while a result is on screen; "Next" resumes it.
  const paused = result !== null || checking || !eventId
  const scanner = useQrScanner({ onDecode: validate, paused })

  const here = useMemo(() => tickets.filter((t) => t.eventId === eventId), [tickets, eventId])
  const refused = rejected.filter((r) => r.eventId === eventId)
  const activity = useMemo(
    () =>
      [
        ...recentCheckIns(here).map((t) => ({ id: t.id, name: t.holderName, tier: t.ticketTypeName, at: t.at, result: 'admitted' })),
        ...rejected.filter((r) => r.eventId === eventId),
      ]
        .sort((a, b) => b.at - a.at)
        .map((a) => ({ ...a, time: clock(a.at) })),
    [here, rejected, eventId],
  )

  const submitManual = (e) => {
    e.preventDefault()
    unlockAudio()
    validate(manual)
    setManual('')
  }

  const statItems = [
    ['Admitted', here.filter((t) => t.status === 'used').length],
    ['Remaining', here.filter((t) => t.status === 'valid').length],
    ['Refused', refused.length],
  ]

  return (
    <Page>
      <PageHeader
        title="Check-in"
        actions={
          events?.length > 0 && (
            <select
              aria-label="Event"
              className="h-9 px-3 max-w-[280px] rounded-lg bg-white border border-slate-200 text-[13px] font-medium text-slate-700 focus:outline-none focus:border-primary"
              value={eventId}
              onChange={(e) => {
                setParams({ event: e.target.value }, { replace: true })
                setResult(null)
              }}
            >
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} · {formatStart(e.startsAt)}
                </option>
              ))}
            </select>
          )
        }
      />

      {events === null ? (
        <div className="py-16 flex justify-center">
          <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" aria-label="Loading" />
        </div>
      ) : !event ? (
        <p className="py-16 text-center text-[13px] text-slate-500">
          {isAdmin ? 'There are no live events to check people in to.' : 'You have no live events. Check-in opens once an admin approves your event.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Camera + manual entry */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <ScannerView
              scanner={scanner}
              paused={paused}
              flash={result?.kind}
              audioOn={audioOn}
              onToggleAudio={() => setAudioOn((v) => !v)}
              onStart={() => {
                unlockAudio()
                scanner.start()
              }}
            />
            <form className="flex items-center gap-2" onSubmit={submitManual}>
              <input
                className="flex-1 min-w-0 h-10 px-3.5 rounded-lg bg-white border border-slate-200 text-[13px] uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-primary"
                placeholder="Or type a ticket ID, e.g. TKT-AB2CD-EF3GH"
                aria-label="Ticket ID"
                required
                type="text"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
              />
              <button className={`${btn.primary} h-10 shrink-0`} type="submit" disabled={checking}>
                {checking ? 'Checking…' : 'Verify'}
              </button>
            </form>
          </div>

          {/* Stats, result, recent */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="grid grid-cols-3 rounded-xl bg-white border border-slate-200 divide-x divide-slate-100">
              {statItems.map(([label, value]) => (
                <div key={label} className="px-3 py-3 text-center">
                  <p key={value} className={`text-[20px] font-bold tracking-tight animate-pop ${label === 'Refused' ? 'text-rose-600' : 'text-slate-900'}`}>
                    {value}
                  </p>
                  <p className="text-[11px] text-slate-500">{label}</p>
                </div>
              ))}
            </div>
            <ScanResult result={result} onNext={() => setResult(null)} />
            <CheckInActivity items={activity} />
          </div>
        </div>
      )}

      <Toast {...toast} />
    </Page>
  )
}
