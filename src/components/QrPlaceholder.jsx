// Decorative QR-style graphic; not a scannable code.
const FINDERS = [
  [10, 10], [110, 10], [10, 110],
]

const MODULES = [
  [
    [60, 15, 8, 8], [75, 15, 12, 8], [95, 15, 8, 8], [60, 30, 14, 8], [80, 30, 8, 8],
    [95, 30, 8, 14], [75, 45, 14, 8], [60, 105, 8, 12], [75, 105, 12, 8], [60, 125, 14, 8],
  ],
  [
    [60, 15, 10, 8], [80, 15, 8, 10], [60, 105, 10, 8], [80, 105, 14, 8],
  ],
]

export default function QrPlaceholder({ variant = 0, className = '' }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 160 160" aria-hidden="true">
      {FINDERS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="40" height="40" rx="2" />
          <rect x={x + 8} y={y + 8} width="24" height="24" fill="#FFFFFF" />
          <rect x={x + 14} y={y + 14} width="12" height="12" />
        </g>
      ))}
      {MODULES[variant % MODULES.length].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />
      ))}
      <rect x="65" y="65" width="30" height="30" rx="2" />
      <rect x="72" y="72" width="16" height="16" fill="#FFFFFF" />
    </svg>
  )
}
