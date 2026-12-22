import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Page, { PageHeader } from '../components/Page'
import StatCard from '../components/StatCard'
import { btn } from '../components/ui'
import Icon from '../components/Icon'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../auth/useAuth'
import { authErrorMessage } from '../auth/roles'
import { cancelEvent, deleteEvent, submitEvent, watchMyEvents } from '../services/events'
import EventsTable from '../components/organizer/EventsTable'
import EventFormModal from '../components/organizer/EventFormModal'
import CancelEventModal from '../components/CancelEventModal'
import LiveStatsDrawer from '../components/organizer/LiveStatsDrawer'

export default function OrganizerPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [deleteFor, setDeleteFor] = useState(null)
  const [cancelFor, setCancelFor] = useState(null)
  const [statsEvent, setStatsEvent] = useState(null)
  const [toast, showToast] = useToast()

  useEffect(
    () =>
      watchMyEvents(
        user.uid,
        (list) => {
          setEvents(list)
          setLoading(false)
        },
        (err) => {
          setLoading(false)
          showToast(authErrorMessage(err), 'error')
        },
      ),
    [user.uid, showToast],
  )

  // A message handed over by another page (e.g. after deleting an event there).
  useEffect(() => {
    if (location.state?.toast) {
      showToast(location.state.toast)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate, showToast])

  const count = (status) => events.filter((e) => e.status === status).length
  const kpis = [
    { label: 'Your events', value: events.length },
    { label: 'Live', value: count('approved') },
    { label: 'In review', value: count('pending') },
    { label: 'Rejected', value: count('rejected'), tone: count('rejected') ? 'danger' : 'default' },
  ]

  // Create → go straight to the new event's page to add ticket types and codes.
  const create = async (form) => {
    const ref = await submitEvent(user, form)
    setCreateOpen(false)
    navigate(`/organizer/events/${ref.id}`, { state: null })
  }

  const remove = async () => {
    const e = deleteFor
    try {
      await deleteEvent(user, e)
      showToast(`“${e.title}” deleted.`)
    } catch (err) {
      showToast(authErrorMessage(err), 'error')
    } finally {
      setDeleteFor(null)
    }
  }

  return (
    <Page>
      <PageHeader
        title="Studio"
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className={btn.primary}>
            <Icon name="add" className="text-[18px]" />
            Create event
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpis.map((k, i) => (
          <StatCard key={k.label} index={i} {...k} />
        ))}
      </div>

      <EventsTable
        events={events}
        loading={loading}
        onStats={setStatsEvent}
        onCancel={setCancelFor}
        onDelete={setDeleteFor}
        onCreate={() => setCreateOpen(true)}
      />

      {createOpen && <EventFormModal onClose={() => setCreateOpen(false)} onSubmit={create} />}
      {deleteFor && (
        <ConfirmModal
          title={`Delete “${deleteFor.title}”?`}
          body="This removes the event, its ticket types, discount codes and poster. This can’t be undone."
          onClose={() => setDeleteFor(null)}
          onConfirm={remove}
        />
      )}
      {cancelFor && (
        <CancelEventModal
          event={cancelFor}
          onClose={() => setCancelFor(null)}
          onConfirm={async (reason) => {
            await cancelEvent(user, cancelFor, reason)
            setCancelFor(null)
            showToast(`“${cancelFor.title}” cancelled.`)
          }}
        />
      )}
      {statsEvent && <LiveStatsDrawer event={statsEvent} onClose={() => setStatsEvent(null)} />}
      <Toast {...toast} />
    </Page>
  )
}
