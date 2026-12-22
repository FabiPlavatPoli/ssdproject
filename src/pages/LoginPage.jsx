import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { ROLE_HOME, authErrorMessage } from '../auth/roles'
import Icon from '../components/Icon'

const inputBase =
  'w-full h-11 px-3.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-1 transition-colors'
const inputOk = 'border-slate-200 focus:border-primary focus:ring-primary'
const inputErr = 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
const labelClass = 'block text-xs font-semibold text-slate-700'
const PHONE_RE = /^\+?[0-9 ().-]{7,20}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Field({ id, label, aside, error, children }) {
  return (
    <div className="space-y-1.5 animate-tab-in">
      <div className="flex items-center justify-between">
        <label className={labelClass} htmlFor={id}>
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error && (
        <p className="text-[12px] text-rose-600 flex items-center gap-1 animate-fade-in">
          <Icon name="error" className="text-[14px]" />
          {error}
        </p>
      )}
    </div>
  )
}

function GoogleLogo() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z" fill="#4285F4" />
      <path d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.13C3.26 21.39 7.34 24 12 24z" fill="#34A853" />
      <path d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.13z" fill="#FBBC05" />
      <path d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.61 1.25 6.58l4.03 3.13c.95-2.83 3.6-4.96 6.72-4.96z" fill="#EA4335" />
    </svg>
  )
}

export default function LoginPage() {
  const { user, register, signIn, signInWithGoogle, notice: authNotice, clearNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Go back where the user came from, otherwise to their role's home page.
  const from = location.state?.from && location.state.from !== '/login' ? location.state.from : null
  const goNext = (role) => navigate(from ?? ROLE_HOME[role] ?? '/', { replace: true })

  const [mode, setMode] = useState('register') // register | signin
  const [role, setRole] = useState('organizer')
  const [form, setForm] = useState({ name: '', email: '', organization: '', phone: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) return <Navigate to={from ?? ROLE_HOME[user.role] ?? '/'} replace />

  const isRegister = mode === 'register'
  const needsOrg = isRegister && role === 'organizer'

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
    setFormError('')
  }

  const switchMode = (m) => {
    setMode(m)
    setErrors({})
    setFormError('')
    setNotice('')
  }

  const validate = () => {
    const e = {}
    if (isRegister && !form.name.trim()) e.name = 'Enter your full name.'
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.'
    if (needsOrg && !form.organization.trim()) e.organization = 'Organizers need an organization or club.'
    if (needsOrg && !PHONE_RE.test(form.phone.trim())) e.phone = 'Enter a valid phone number.'
    if (isRegister && form.password.length < 8) e.password = 'Use at least 8 characters.'
    if (!isRegister && !form.password) e.password = 'Enter your password.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const run = async (action) => {
    setSubmitting(true)
    setFormError('')
    clearNotice()
    try {
      const profile = await action()
      goNext(profile.role)
    } catch (err) {
      setFormError(authErrorMessage(err))
      setSubmitting(false)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    setNotice('')
    if (!validate()) return
    run(() => (isRegister ? register({ ...form, role }) : signIn(form)))
  }

  const google = () => {
    setNotice('')
    // New organizer accounts still need their organization and phone, even with Google.
    if (needsOrg) {
      const e = {}
      if (!form.organization.trim()) e.organization = 'Enter your organization first, then continue with Google.'
      if (!PHONE_RE.test(form.phone.trim())) e.phone = 'Enter your phone number first, then continue with Google.'
      if (Object.keys(e).length) return setErrors(e)
    }
    run(() => signInWithGoogle({ role: isRegister ? role : 'attendee', organization: form.organization, phone: form.phone }))
  }

  const ctaText = isRegister ? (role === 'organizer' ? 'Create organizer account' : 'Create attendee account') : 'Sign in'

  const roleBtn = (active) =>
    `flex items-center justify-center gap-2 py-2 px-3 border rounded-xl text-xs sm:text-sm transition-all ${
      active ? 'border-primary bg-primary-fixed/40 text-on-primary-fixed-variant font-semibold' : 'border-slate-200 hover:border-slate-300 text-slate-600 font-medium'
    }`

  return (
    <div className="bg-blush-canvas text-slate-800 font-body-md antialiased min-h-screen flex flex-col justify-between selection:bg-primary-fixed selection:text-on-primary-fixed-variant">
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-headline font-bold text-lg shadow-sm">
            E
          </div>
          <span className="font-headline font-bold text-lg tracking-tight text-slate-900">EventPulse</span>
        </Link>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="hidden sm:inline">Need support?</span>
          <a className="text-primary hover:text-on-primary-fixed-variant font-medium transition-colors" href="#">
            Help Center
          </a>
        </div>
      </header>

      <main className="w-full flex-1 flex items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-[460px] bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(61,0,38,0.06),0_1px_3px_rgba(61,0,38,0.04)] p-8 sm:p-10 animate-dialog-in">
          <div key={mode} className="text-center mb-7 animate-tab-in">
            <h1 className="font-headline text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isRegister
                ? 'Join EventPulse to discover and host campus experiences'
                : 'Enter your credentials to access your EventPulse account'}
            </p>
          </div>

          {/* Segmented switcher with sliding indicator */}
          <div className="relative p-1 bg-slate-100 rounded-xl flex items-center mb-6" role="tablist">
            <span
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isRegister ? 'translate-x-0' : 'translate-x-full'
              }`}
              aria-hidden="true"
            />
            {[
              ['register', 'Create account'],
              ['signin', 'Sign in'],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`relative z-10 flex-1 py-2 text-xs sm:text-sm rounded-lg transition-colors ${
                  mode === m ? 'font-semibold text-slate-900' : 'font-medium text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {isRegister && (
            <div className="space-y-1.5 mb-5 animate-tab-in">
              <span className={`${labelClass} uppercase tracking-wide`}>Account type</span>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={roleBtn(role === 'attendee')} onClick={() => setRole('attendee')} aria-pressed={role === 'attendee'}>
                  <Icon name="person" className="text-[18px]" />
                  Attendee
                </button>
                <button type="button" className={roleBtn(role === 'organizer')} onClick={() => setRole('organizer')} aria-pressed={role === 'organizer'}>
                  <Icon name="storefront" className="text-[18px]" />
                  Organizer
                </button>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={google}
            disabled={submitting}
            className="disabled:opacity-60 w-full h-11 px-4 border border-slate-200 hover:border-slate-300 rounded-xl bg-white hover:bg-slate-50/70 text-slate-700 text-sm font-medium flex items-center justify-center gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] group"
          >
            <GoogleLogo />
            <span className="group-hover:text-slate-900">Continue with Google</span>
          </button>

          <div className="relative my-6 flex items-center justify-center">
            <div className="w-full border-t border-slate-200 absolute" />
            <span className="relative bg-white px-3 text-xs uppercase tracking-wider text-slate-400 font-medium whitespace-nowrap">
              or with email
            </span>
          </div>

          {notice && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-primary-fixed/50 text-on-primary-fixed-variant text-[13px] flex items-start gap-2 animate-fade-in">
              <Icon name="info" className="text-[18px] shrink-0" />
              <span>{notice}</span>
            </div>
          )}
          {(formError || authNotice) && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-[13px] flex items-start gap-2 animate-fade-in" role="alert">
              <Icon name="error" className="text-[18px] shrink-0" />
              <span>{formError || authNotice}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={submit} noValidate>

            {isRegister && (
              <Field id="input-name" label="Full name" error={errors.name}>
                <input
                  id="input-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Alex Morgan"
                  value={form.name}
                  onChange={set('name')}
                  className={`${inputBase} ${errors.name ? inputErr : inputOk}`}
                />
              </Field>
            )}

            <Field id="input-email" label="Email" error={errors.email}>
              <input
                id="input-email"
                type="email"
                autoComplete="email"
                placeholder="name@domain.edu"
                value={form.email}
                onChange={set('email')}
                className={`${inputBase} ${errors.email ? inputErr : inputOk}`}
              />
            </Field>

            {needsOrg && (
              <Field
                id="input-org"
                label="Organization or club"
                aside={<span className="text-[11px] text-slate-400">Required</span>}
                error={errors.organization}
              >
                <input
                  id="input-org"
                  type="text"
                  autoComplete="organization"
                  placeholder="e.g. Robotics Association"
                  value={form.organization}
                  onChange={set('organization')}
                  className={`${inputBase} ${errors.organization ? inputErr : inputOk}`}
                />
              </Field>
            )}

            {needsOrg && (
              <Field
                id="input-phone"
                label="Contact phone"
                aside={<span className="text-[11px] text-slate-400">Required</span>}
                error={errors.phone}
              >
                <input
                  id="input-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. +40 712 345 678"
                  value={form.phone}
                  onChange={set('phone')}
                  className={`${inputBase} ${errors.phone ? inputErr : inputOk}`}
                />
              </Field>
            )}

            <Field
              id="input-password"
              label="Password"
              error={errors.password}
              aside={
                !isRegister && (
                  <button
                    type="button"
                    className="text-xs text-primary hover:text-on-primary-fixed-variant font-medium"
                    onClick={() => setNotice('Password reset isn’t available yet.')}
                  >
                    Forgot?
                  </button>
                )
              }
            >
              <div className="relative">
                <input
                  id="input-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                  value={form.password}
                  onChange={set('password')}
                  className={`${inputBase} pr-10 ${errors.password ? inputErr : inputOk}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 flex items-center justify-center p-1"
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} className="text-[19px]" />
                </button>
              </div>
            </Field>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-primary hover:bg-on-primary-fixed-variant active:bg-on-primary-container text-white font-medium text-sm shadow-sm hover:shadow flex items-center justify-center gap-1.5 disabled:opacity-80 disabled:cursor-wait"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    <span>{isRegister ? 'Creating account…' : 'Signing in…'}</span>
                  </>
                ) : (
                  <>
                    <span key={ctaText} className="animate-fade-in">
                      {ctaText}
                    </span>
                    <Icon name="arrow_forward" className="text-[18px]" />
                  </>
                )}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400 leading-relaxed">
            By continuing, you agree to EventPulse{' '}
            <a className="text-slate-600 hover:text-primary underline underline-offset-2" href="#">
              Terms of service
            </a>{' '}
            and{' '}
            <a className="text-slate-600 hover:text-primary underline underline-offset-2" href="#">
              Privacy policy
            </a>
            .
          </p>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border-t border-slate-200/60">
        <div>© 2025 EventPulse Inc. All rights reserved.</div>
        <div className="flex items-center gap-6">
          <Link className="hover:text-slate-600 transition-colors" to="/admin">
            Admin portal
          </Link>
          <a className="hover:text-slate-600 transition-colors" href="#">
            Status
          </a>
          <a className="hover:text-slate-600 transition-colors" href="#">
            Security
          </a>
        </div>
      </footer>
    </div>
  )
}
