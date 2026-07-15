import { useState, useRef, useEffect } from 'react'

// ─── SVG Icons ────────────────────────────────────────────────────────────────

function BarIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3"  y="12" width="4" height="8" rx="1" fill="currentColor" stroke="none" />
      <rect x="10" y="7"  width="4" height="13" rx="1" fill="currentColor" stroke="none" />
      <rect x="17" y="3"  width="4" height="17" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LineIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 17 8 10 13 14 18 6 21 9" />
      <circle cx="3"  cy="17" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="8"  cy="10" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="13" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="18" cy="6"  r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

function AreaIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
      <path d="M3 18 L7 10 L12 14 L17 7 L21 10 L21 18 Z" opacity="0.25" />
      <polyline points="3 18 7 10 12 14 17 7 21 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function PieIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2 A10 10 0 0 1 22 12 L12 12 Z" opacity="0.9" />
      <path d="M12 12 L22 12 A10 10 0 0 1 6 20 Z" opacity="0.6" />
      <path d="M12 12 L6 20 A10 10 0 0 1 2 12 Z" opacity="0.35" />
      <path d="M12 12 L2 12 A10 10 0 0 1 12 2 Z" opacity="0.7" />
    </svg>
  )
}

function DonutIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" strokeWidth="5" stroke="white" />
    </svg>
  )
}

function TableIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="3" y1="9"  x2="21" y2="9" />
      <line x1="3" y1="15" x2="21" y2="15" />
      <line x1="9" y1="3"  x2="9"  y2="21" />
    </svg>
  )
}

// ─── Type definitions ─────────────────────────────────────────────────────────

const CHART_TYPES = [
  { value: 'bar',   label: 'Bar',   Icon: BarIcon   },
  { value: 'line',  label: 'Line',  Icon: LineIcon  },
  { value: 'area',  label: 'Area',  Icon: AreaIcon  },
  { value: 'pie',   label: 'Pie',   Icon: PieIcon   },
  { value: 'donut', label: 'Donut', Icon: DonutIcon },
  { value: 'table', label: 'Table', Icon: TableIcon },
]

export { CHART_TYPES }

/**
 * Sentence-UI pill for picking one of the 6 chart types.
 * Opens a 3×2 icon grid on click.
 */
export default function ChartTypePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const current = CHART_TYPES.find(t => t.value === value) ?? CHART_TYPES[0]
  const { Icon } = current

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer"
      >
        <Icon size={14} />
        {current.label}
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-50 bg-white rounded-xl shadow-xl border border-stone-100 p-2 grid grid-cols-3 gap-1 w-[192px]">
          {CHART_TYPES.map(({ value: v, label, Icon: TIcon }) => (
            <button
              key={v}
              type="button"
              onClick={() => { onChange(v); setOpen(false) }}
              className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${
                value === v
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              <TIcon size={18} />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
