import { useCallback, useEffect, useRef, useState } from 'react'
import Page, { PageHeader } from '../components/Page'
import { btn } from '../components/ui'
import { DEMO_CODES, GATE_NAME, INITIAL_ACTIVITY, INITIAL_CHECKED_IN, INITIAL_STATS, REGISTRY } from '../data/checkin'
import { useQrScanner } from '../hooks/useQrScanner'
import { useToast } from '../hooks/useToast'
import { playError, playSuccess, playWarning, unlockAudio } from '../lib/sound'
import Icon from '../components/Icon'
import Toast from '../components/Toast'
import ScannerView from '../components/checkin/ScannerView'
import ScanResult from '../components/checkin/ScanResult'
import CheckInActivity from '../components/checkin/CheckInActivity'

const nowHHMM = () => new Date().toTimeString().slice(0, 5)

export default function CheckInPage() {
  const [activity, setActivity] = useState(INITIAL_ACTIVITY)
  const [stats, setStats] = useState(INITIAL_STATS)
  const [result, setResult] = useState(null)
  const [manual, setManual] = useState('')
  const [audioOn, setAudioOn] = useState(true)
  const [showSamples, setShowSamples] = useState(false)
  const [toast, showToast] = useToast()
  const seq = useRef(0)

  // Kept in refs (not state) so the camera callback always sees the latest values without re-subscribing.
  const checkedInRef = useRef(INITIAL_CHECKED_IN)
  const audioRef = useRef(audioOn)
  useEffect(() => {
    audioRef.current = audioOn
  }, [audioOn])

  const log = (name, tier, kind) =>
    setActivity((list) => [{ id: `s${++seq.current}`, name, tier, time: nowHHMM(), result: kind }, ...list])

  const validate = useCallback((raw) => {
    const code = raw.trim().toUpperCase()
    if (!code) return
    const ticket = REGISTRY[code]
    const id = ++seq.current
    const sound = audioRef.current

    if (!ticket) {
      setResult({ id, kind: 'notfound', code })
      setStats((s) => ({ ...s, flagged: s.flagged + 1 }))
      log('Unknown code', code, 'notfound')
      if (sound) playError()
      return
    }
    if (ticket.status === 'cancelled') {
      setResult({ id, kind: 'cancelled', code, ticket })
      setStats((s) => ({ ...s, flagged: s.flagged + 1 }))
      log(ticket.name, ticket.tier, 'cancelled')
      if (sound) playError()
      return
    }
    const previous = checkedInRef.current[code]
    if (previous) {
      setResult({ id, kind: 'duplicate', code, ticket, previous })
      setStats((s) => ({ ...s, flagged: s.flagged + 1 }))
      log(ticket.name, ticket.tier, 'duplicate')
      if (sound) playWarning()
      return
    }
    const entry = { time: nowHHMM(), gate: GATE_NAME }
    checkedInRef.current = { ...checkedInRef.current, [code]: entry }
    setResult({ id, kind: 'admitted', code, ticket })
    setStats((s) => ({ ...s, admitted: s.admitted + 1, remaining: Math.max(0, s.remaining - 1) }))
    log(ticket.name, ticket.tier, 'admitted')
    if (sound) playSuccess()
  }, [])

  // Scanning pauses while a result is on screen; "Next"/"Dismiss" resumes it.
  const scanner = useQrScanner({ onDecode: validate, paused: result !== null })

  const startCamera = () => {
    unlockAudio()
    scanner.start()
  }

  const submitManual = (e) => {
    e.preventDefault()
    unlockAudio()
    validate(manual)
    setManual('')
  }

  const next = () => setResult(null)

  const override = () => {
    log(result.ticket.name, result.ticket.tier, 'override')
    setResult({ ...result, id: ++seq.current, kind: 'override' })
    showToast(`Supervisor override recorded: ${result.ticket.name} admitted.`)
    if (audioOn) playSuccess()
  }

  const statItems = [
    ['Admitted', stats.admitted],
    ['Remaining', stats.remaining],
    ['Flagged', stats.flagged],
  ]

  return (
    <Page>
      <PageHeader
        title="Check-in"
        actions={
          <span className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-[13px] font-medium text-slate-600 inline-flex items-center gap-1.5">
            <Icon name="door_front" className="text-[18px] text-slate-400" />
            {GATE_NAME}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Camera + manual entry */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <ScannerView
            scanner={scanner}
            paused={result !== null}
            flash={result?.kind}
            audioOn={audioOn}
            onToggleAudio={() => setAudioOn((v) => !v)}
            onStart={startCamera}
          />
          <form className="flex items-center gap-2" onSubmit={submitManual}>
            <input
              className="flex-1 min-w-0 h-10 px-3.5 rounded-lg bg-white border border-slate-200 text-[13px] uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-primary"
              placeholder="Or type a ticket ID"
              required
              type="text"
              value={manual}
              onChange={(e) => setManual(e.target.value)}
            />
            <button className={`${btn.primary} h-10 shrink-0`} type="submit">
              Verify
            </button>
          </form>
          <div>
            <button
              type="button"
              onClick={() => setShowSamples((v) => !v)}
              className="text-[12px] text-slate-400 hover:text-slate-600 flex items-center gap-0.5"
            >
              Sample codes
              <Icon name="expand_more" className={`text-[16px] transition-transform ${showSamples ? 'rotate-180' : ''}`} />
            </button>
            {showSamples && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 animate-tab-in">
                {DEMO_CODES.map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => setManual(d.code)}
                    className="px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-slate-300 text-[11px] text-slate-600"
                  >
                    <span className="font-mono text-slate-800">{d.code}</span> · {d.hint}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats, result, recent */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="grid grid-cols-3 rounded-xl bg-white border border-slate-200 divide-x divide-slate-100">
            {statItems.map(([label, value]) => (
              <div key={label} className="px-3 py-3 text-center">
                <p key={value} className={`text-[20px] font-bold tracking-tight animate-pop ${label === 'Flagged' ? 'text-rose-600' : 'text-slate-900'}`}>
                  {value}
                </p>
                <p className="text-[11px] text-slate-500">{label}</p>
              </div>
            ))}
          </div>
          <ScanResult result={result} onNext={next} onOverride={override} />
          <CheckInActivity items={activity} />
        </div>
      </div>

      <Toast {...toast} />
    </Page>
  )
}
