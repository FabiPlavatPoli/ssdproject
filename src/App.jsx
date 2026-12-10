import { lazy, Suspense } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import HomePage from './pages/HomePage'
import RequireRole from './auth/RequireRole'

// Other pages load on demand so the first visit downloads less (e.g. the QR scanner only loads on Check-in).
const TicketsPage = lazy(() => import('./pages/TicketsPage'))
const OrganizerPage = lazy(() => import('./pages/OrganizerPage'))
const OrganizerEventPage = lazy(() => import('./pages/OrganizerEventPage'))
const EventDetailPage = lazy(() => import('./pages/EventDetailPage'))
const CheckInPage = lazy(() => import('./pages/CheckInPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))

function PageLoading() {
  return (
    <div className="py-24 flex justify-center" aria-label="Loading">
      <span className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-primary animate-spin" />
    </div>
  )
}

/** Shared chrome (navbar + footer) for the main app pages. */
function MainLayout() {
  const { pathname } = useLocation()
  return (
    <div className="bg-blush-canvas font-body-md text-slate-900 antialiased min-h-screen flex flex-col">
      <Header />
      <main className="w-full pt-[92px] md:pt-14 bg-blush-canvas flex-1">
        {/* Keyed so each page plays its entrance animation. Animation fill is "backwards" so no transform
            lingers afterwards (a lingering transform would break position:fixed modals inside the page). */}
        <div key={pathname} className="animate-page-in">
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/tickets"
            element={
              <RequireRole>
                <TicketsPage />
              </RequireRole>
            }
          />
          <Route
            path="/organizer"
            element={
              <RequireRole roles={['organizer', 'admin']}>
                <OrganizerPage />
              </RequireRole>
            }
          />
          <Route
            path="/organizer/events/:id"
            element={
              <RequireRole roles={['organizer', 'admin']}>
                <OrganizerEventPage />
              </RequireRole>
            }
          />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route
            path="/check-in"
            element={
              <RequireRole roles={['organizer', 'admin']}>
                <CheckInPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireRole roles={['admin']}>
                <AdminPage />
              </RequireRole>
            }
          />
        </Route>
        {/* Standalone page with its own minimal header/footer */}
        <Route
          path="/login"
          element={
            <Suspense fallback={<PageLoading />}>
              <LoginPage />
            </Suspense>
          }
        />
      </Routes>
    </>
  )
}

export default App
