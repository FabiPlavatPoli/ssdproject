import { useEffect, useMemo, useState } from 'react'
import Page, { PageHeader } from '../components/Page'
import StatCard from '../components/StatCard'
import { btn, pill, sectionTitle } from '../components/ui'
import { HIGH_CAPACITY_SEATS } from '../data/admin'
import Icon from '../components/Icon'
import Toast from '../components/Toast'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../auth/useAuth'
import { authErrorMessage } from '../auth/roles'
import { cancelEvent, eventImage, formatStart, reviewEvent, watchApprovedEvents, watchPendingEvents } from '../services/events'
import { changeRole, setBlocked, watchUsers } from '../services/users'
import { watchAuditLog } from '../services/audit'
import CancelEventModal from '../components/CancelEventModal'
import LiveEventsPanel from '../components/admin/LiveEventsPanel'
import SubmissionCard from '../components/admin/SubmissionCard'
import SubmissionDetailsModal from '../components/admin/SubmissionDetailsModal'
import RejectModal from '../components/admin/RejectModal'
import UsersPanel from '../components/admin/UsersPanel'
import ChangeRoleModal from '../components/admin/ChangeRoleModal'
import BlockUserModal from '../components/admin/BlockUserModal'
import PoliciesPanel from '../components/admin/PoliciesPanel'

const EXIT_MS = 300
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function stamp(ts) {
  if (!ts?.toDate) return 'Just now'
  const d = ts.toDate()
  return `${MONTHS[d.getMonth()]} ${d.getDate()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const AUDIT_STYLE = {
  approve: { icon: 'check_circle', tone: 'text-tertiary' },
  reject: { icon: 'cancel', tone: 'text-error' },
  remove: { icon: 'event_busy', tone: 'text-error' },
  role: { icon: 'manage_accounts', tone: 'text-primary' },
  block: { icon: 'block', tone: 'text-error' },
  unblock: { icon: 'lock_open', tone: 'text-tertiary' },
}

/** Firestore event -> shape used by the submission card / details modal. */
const toSubmission = (e) => ({
  ...e,
  organizer: e.organization || e.organizerName,
  date: formatStart(e.startsAt),
  seats: e.capacity,
  priceLabel: e.price > 0 ? `$${e.price}` : 'Free',
  pricing: e.price > 0 ? `$${Number(e.price).toFixed(2)} per ticket` : 'Free',
  image: eventImage(e),
  flag: null,
})

export default function AdminPage() {
  const { user: me } = useAuth()
  const [tab, setTab] = useState('submissions')
  const [subFilter, setSubFilter] = useState('all')
  const [pending, setPending] = useState([])
  const [liveEvents, setLiveEvents] = useState([])
  const [removeFor, setRemoveFor] = useState(null)
  const [rawUsers, setRawUsers] = useState([])
  const [rawAudit, setRawAudit] = useState([])
  const [leaving, setLeaving] = useState(() => new Set())
  const [detailsFor, setDetailsFor] = useState(null)
  const [rejectFor, setRejectFor] = useState(null)
  const [roleFor, setRoleFor] = useState(null)
  const [blockFor, setBlockFor] = useState(null)
  const [toast, showToast] = useToast()

  // Live data from Firestore
  useEffect(() => {
    const fail = (err) => showToast(authErrorMessage(err), 'error')
    const subs = [
      watchPendingEvents(setPending, fail),
      watchApprovedEvents(setLiveEvents, fail),
      watchUsers(setRawUsers, fail),
      watchAuditLog(setRawAudit, fail),
    ]
    return () => subs.forEach((unsub) => unsub())
  }, [showToast])

  const submissions = useMemo(() => pending.map(toSubmission), [pending])

  const users = useMemo(
    () =>
      [...rawUsers]
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        .map((u) => ({
          ...u,
          id: u.uid,
          role: cap(u.role || 'attendee'),
          affiliation: u.organization || '—',
          registered: stamp(u.createdAt),
          roleNote: u.uid === me.uid ? 'you' : undefined,
          protected: u.uid === me.uid, // admins can't change or block themselves
        })),
    [rawUsers, me.uid],
  )

  const audit = useMemo(
    () =>
      rawAudit.map((a) => ({
        id: a.id,
        ...(AUDIT_STYLE[a.type] ?? { icon: 'history', tone: 'text-slate-400' }),
        text: a.actorName ? `${a.text} — by ${a.actorName}` : a.text,
        time: stamp(a.createdAt),
      })),
    [rawAudit],
  )

  // Animate a submission out, then write the decision (the live query then drops it).
  const decide = (s, decision, reason) => {
    setLeaving((set) => new Set(set).add(s.id))
    setTimeout(async () => {
      try {
        await reviewEvent(me, s, decision, reason)
        showToast(
          decision === 'approved'
            ? `“${s.title}” approved and published.`
            : `Submission rejected. ${s.organizer} will see your reason.`,
          decision === 'approved' ? 'success' : 'error',
        )
      } catch (err) {
        showToast(authErrorMessage(err), 'error')
      } finally {
        setLeaving((set) => {
          const next = new Set(set)
          next.delete(s.id)
          return next
        })
      }
    }, EXIT_MS)
  }

  const approve = (s) => decide(s, 'approved')

  const reject = (reason) => {
    const s = rejectFor
    setRejectFor(null)
    decide(s, 'rejected', reason)
  }

  const raw = (u) => rawUsers.find((x) => x.uid === u.id)

  const saveRole = async (role) => {
    const u = roleFor
    setRoleFor(null)
    try {
      await changeRole(me, raw(u), role.toLowerCase())
      showToast(`${u.name} is now an ${role.toLowerCase()}.`)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    }
  }

  const block = async () => {
    const u = blockFor
    setBlockFor(null)
    try {
      await setBlocked(me, raw(u), true)
      showToast(`${u.name} blocked. They've been signed out.`, 'error')
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    }
  }

  const unblock = async (u) => {
    try {
      await setBlocked(me, raw(u), false)
      showToast(`${u.name} unblocked.`)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    }
  }

  const blockedUsers = rawUsers.filter((u) => u.blocked).length

  const kpis = [
    { label: 'Pending review', value: submissions.length },
    { label: 'Active users', value: rawUsers.length - blockedUsers },
    { label: 'Live events', value: liveEvents.length },
    { label: 'Blocked users', value: blockedUsers, tone: blockedUsers ? 'danger' : 'default' },
  ]

  const visibleSubs = useMemo(
    () => submissions.filter((s) => (subFilter === 'high' ? s.seats >= HIGH_CAPACITY_SEATS : true)),
    [submissions, subFilter],
  )

  const tabs = [
    ['submissions', `Submissions (${submissions.length})`],
    ['live', `Live events (${liveEvents.length})`],
    ['users', `Users (${rawUsers.length})`],
    ['audits', 'Policies & audit log'],
  ]

  const subChips = [
    ['all', `All (${submissions.length})`],
    ['high', 'High capacity'],
  ]

  return (
    <Page>
      <PageHeader
        title="Moderation"
        actions={
          <button className={btn.secondary} type="button" onClick={() => setTab('audits')}>
            <Icon name="history_edu" className="text-[18px] text-slate-400" />
            Audit log
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpis.map((k, i) => (
          <StatCard key={k.label} index={i} label={k.label} value={k.value} tone={k.tone} />
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 mb-6 flex-wrap" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={pill(tab === id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div key={tab} className="animate-tab-in" role="tabpanel">
        {tab === 'submissions' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className={sectionTitle}>Awaiting approval</h2>
              <div className="flex items-center gap-1.5 flex-wrap">
                {subChips.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSubFilter(id)}
                    className={pill(subFilter === id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {visibleSubs.length > 0 ? (
              <div key={subFilter} className="space-y-3">
                {visibleSubs.map((s, i) => (
                  <SubmissionCard
                    key={s.id}
                    submission={s}
                    index={i}
                    leaving={leaving.has(s.id)}
                    onDetails={setDetailsFor}
                    onReject={setRejectFor}
                    onApprove={approve}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center text-center gap-2 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-tertiary-fixed/50 text-tertiary flex items-center justify-center">
                  <Icon name="task_alt" className="text-[26px]" />
                </div>
                <p className="font-label-lg text-label-lg text-on-surface font-semibold">
                  {submissions.length === 0 ? 'All caught up' : 'Nothing in this filter'}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {submissions.length === 0 ? 'There are no submissions waiting for review.' : 'Try another filter.'}
                </p>
              </div>
            )}
          </div>
        )}

        {tab === 'live' && <LiveEventsPanel events={liveEvents} onRemove={setRemoveFor} />}

        {tab === 'users' && (
          <UsersPanel users={users} onChangeRole={setRoleFor} onBlock={setBlockFor} onUnblock={unblock} />
        )}

        {tab === 'audits' && <PoliciesPanel audit={audit} />}
      </div>

      <SubmissionDetailsModal submission={detailsFor} onClose={() => setDetailsFor(null)} />
      {rejectFor && <RejectModal submission={rejectFor} onClose={() => setRejectFor(null)} onConfirm={reject} />}
      {removeFor && (
        <CancelEventModal
          byAdmin
          event={removeFor}
          onClose={() => setRemoveFor(null)}
          onConfirm={async (reason) => {
            await cancelEvent(me, removeFor, reason)
            setRemoveFor(null)
            showToast(`“${removeFor.title}” removed.`)
          }}
        />
      )}
      {roleFor && <ChangeRoleModal user={roleFor} onClose={() => setRoleFor(null)} onSave={saveRole} />}
      <BlockUserModal user={blockFor} onClose={() => setBlockFor(null)} onConfirm={block} />
      <Toast {...toast} />
    </Page>
  )
}
