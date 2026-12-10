export default function Toast({ message, visible, tone = 'success' }) {
  const isError = tone === 'error'
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 sm:max-w-sm z-50 transform transition-all duration-300 pointer-events-none flex items-center gap-space-sm bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-xl ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'
      }`}
    >
      <span
        className={`material-symbols-outlined text-[20px] ${isError ? 'text-[#ffb4ab]' : 'text-tertiary-fixed'}`}
        style={{ fontVariationSettings: '"FILL" 1' }}
        aria-hidden="true"
      >
        {isError ? 'error' : 'check_circle'}
      </span>
      <span className="font-body-md text-body-md font-medium min-w-0">{message}</span>
    </div>
  )
}
