import { useState, useRef, useEffect, useMemo } from 'react'
import useFilterStore from '../../stores/filterStore.js'
import useDataStore from '../../stores/dataStore.js'
import DateRangePicker from './DateRangePicker.jsx'

function buildFilterDims(rows, columns) {
  const dims = []
  for (const c of columns.filter(col => col.type === 'text')) {
    const values = [...new Set(rows.map(r => String(r[c.col] ?? '')).filter(Boolean))].sort()
    if (values.length >= 2 && values.length <= 12) dims.push({ col: c.col, label: c.label, values })
  }
  return dims.sort((a, b) => a.values.length - b.values.length).slice(0, 4)
}

function Check() {
  return (
    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="2 6 5 9 10 3" />
    </svg>
  )
}

function Chevron() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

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
        <Chevron />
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
                  {checked && <Check />}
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

function ApplyToFilter({ charts, appliesTo, onToggle, onAll }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const scoped = appliesTo.length > 0
  const label  = scoped ? `${appliesTo.length} chart${appliesTo.length !== 1 ? 's' : ''}` : 'All charts'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
          scoped
            ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
            : 'bg-white text-stone-500 border-stone-200 hover:border-stone-300 hover:text-stone-700'
        }`}
      >
        <span className="text-stone-400 font-normal">Apply to</span>
        {label}
        <Chevron />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-30 bg-white rounded-xl shadow-lg border border-stone-100 py-1 min-w-[220px] max-h-72 overflow-y-auto">
          <button
            type="button"
            onClick={onAll}
            className="w-full text-left px-3 py-2 text-sm flex items-center gap-2.5 hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${!scoped ? 'bg-indigo-500 border-indigo-500' : 'border-stone-300'}`}>
              {!scoped && <Check />}
            </span>
            <span className="text-stone-700 font-medium">All charts</span>
          </button>
          <div className="my-1 border-t border-stone-100" />
          {charts.map(c => {
            const checked = appliesTo.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onToggle(c.id)}
                className="w-full text-left px-3 py-2 text-sm flex items-center gap-2.5 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${checked ? 'bg-indigo-500 border-indigo-500' : 'border-stone-300'}`}>
                  {checked && <Check />}
                </span>
                <span className="text-stone-700 truncate">{c.title}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function FilterBar({ charts = [] }) {
  const { dateRange, dimensions, appliesTo, setDateRange, toggleDimension, toggleTarget, setAppliesTo, clearFilters } = useFilterStore()
  const rows    = useDataStore(s => s.rows)
  const columns = useDataStore(s => s.columns)

  const filterDims = useMemo(() => buildFilterDims(rows, columns), [rows, columns])
  const hasDate    = useMemo(() => columns.some(c => c.type === 'date'), [columns])

  const activeCount = Object.values(dimensions).reduce((n, v) => n + v.length, 0)
  const hasActive   = dateRange.from || dateRange.to || activeCount > 0 || appliesTo.length > 0
  const canScope    = charts.length >= 2

  if (!hasDate && filterDims.length === 0) return null

  return (
    <div className="flex items-center gap-3 flex-wrap bg-white border border-stone-200 rounded-2xl px-4 py-3 mb-5">
      {hasDate && <DateRangePicker value={dateRange} onChange={setDateRange} />}

      {hasDate && filterDims.length > 0 && <div className="w-px h-4 bg-stone-200 shrink-0" />}

      {filterDims.map(dim => (
        <MultiSelectFilter
          key={dim.col}
          label={dim.label}
          options={dim.values}
          selected={dimensions[dim.col] ?? []}
          onToggle={(value) => toggleDimension(dim.col, value)}
        />
      ))}

      {canScope && (
        <>
          <div className="w-px h-4 bg-stone-200 shrink-0" />
          <ApplyToFilter
            charts={charts}
            appliesTo={appliesTo}
            onToggle={toggleTarget}
            onAll={() => setAppliesTo([])}
          />
        </>
      )}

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
