import { useState, useRef, useEffect } from 'react'
import useFilterStore from '../../stores/filterStore.js'
import DateRangePicker from './DateRangePicker.jsx'

const ALL_REGIONS  = ['North', 'South', 'East', 'West']
const ALL_CHANNELS = ['Online', 'Retail', 'Partner']

// ─── Reusable multi-select pill ───────────────────────────────────────────────

function MultiSelectFilter({ label, options, selected, onToggle }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const hasSelected = selected.length > 0

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
          hasSelected
            ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
            : 'bg-white text-stone-500 border-stone-200 hover:border-stone-300 hover:text-stone-700'
        }`}
      >
        {label}
        {hasSelected && (
          <span className="bg-indigo-500 text-white rounded-full text-[9px] font-bold w-4 h-4 flex items-center justify-center">
            {selected.length}
          </span>
        )}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-30 bg-white rounded-xl shadow-lg border border-stone-100 py-1 min-w-[150px]">
          {options.map(opt => {
            const checked = selected.includes(opt)
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onToggle(opt)}
                className="w-full text-left px-3 py-2 text-sm flex items-center gap-2.5 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  checked ? 'bg-indigo-500 border-indigo-500' : 'border-stone-300'
                }`}>
                  {checked && (
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="2 6 5 9 10 3" />
                    </svg>
                  )}
                </span>
                <span className="text-stone-700">{opt}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Filter bar ───────────────────────────────────────────────────────────────

export default function FilterBar() {
  const { dateRange, regions, channels, setDateRange, toggleRegion, toggleChannel, clearFilters } = useFilterStore()

  const hasActive = dateRange.from || dateRange.to || regions.length > 0 || channels.length > 0

  return (
    <div className="flex items-center gap-3 flex-wrap bg-white border border-stone-200 rounded-2xl px-4 py-3 mb-5">
      <DateRangePicker value={dateRange} onChange={setDateRange} />

      <div className="w-px h-4 bg-stone-200 shrink-0" />

      <MultiSelectFilter
        label="Region"
        options={ALL_REGIONS}
        selected={regions}
        onToggle={toggleRegion}
      />

      <MultiSelectFilter
        label="Channel"
        options={ALL_CHANNELS}
        selected={channels}
        onToggle={toggleChannel}
      />

      {hasActive && (
        <button
          type="button"
          onClick={clearFilters}
          className="ml-auto text-xs text-rose-500 hover:text-rose-600 font-medium transition-colors cursor-pointer flex items-center gap-1"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          Clear filters
        </button>
      )}
    </div>
  )
}
