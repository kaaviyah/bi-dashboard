import { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Button from '../ui/Button.jsx'
import useAnchoredMenu from '../ui/useAnchoredMenu.js'
import FieldDropdown from './FieldDropdown.jsx'
import ChartTypePicker from './ChartTypePicker.jsx'
import LivePreview from './LivePreview.jsx'
import SuggestionsPanel from './SuggestionsPanel.jsx'
import { classifyColumns, getMeasures, getDimensions } from '../../utils/columnClassifier.js'

// ─── Aggregation picker ───────────────────────────────────────────────────────

const AGG_OPTIONS = [
  { value: 'sum',   label: 'Total'   },
  { value: 'avg',   label: 'Average' },
  { value: 'count', label: 'Count'   },
]

function AggPicker({ value, onChange }) {
  const { open, setOpen, rect, anchorRef, menuRef } = useAnchoredMenu()
  const selected = AGG_OPTIONS.find(a => a.value === value) ?? AGG_OPTIONS[0]
  return (
    <div className="relative inline-block">
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded-xl text-sm font-semibold transition-all cursor-pointer"
      >
        {selected.label}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {open && rect && createPortal(
        <div
          ref={menuRef}
          style={{ position: 'fixed', left: rect.left, top: rect.top, zIndex: 9999 }}
          className="bg-white rounded-xl shadow-xl border border-stone-100 py-1 w-[130px]"
        >
          {AGG_OPTIONS.map(a => (
            <button
              key={a.value}
              type="button"
              onClick={() => { onChange(a.value); setOpen(false) }}
              className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                value === a.value ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-stone-700 hover:bg-stone-50'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function autoTitle(config, columns) {
  const m = columns.find(c => c.col === config.measure)
  const g = columns.find(c => c.col === config.groupBy)
  if (!m || !g) return ''
  const aggLabel = AGG_OPTIONS.find(a => a.value === config.agg)?.label ?? 'Total'
  return `${aggLabel} ${m.label} by ${g.label}`
}

const EMPTY = { type: 'bar', measure: '', groupBy: '', splitBy: null, agg: 'sum', title: '' }

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * The hero Chart Builder modal — used to both add and edit charts.
 *
 * Props:
 *   open       — boolean
 *   onClose    — () => void
 *   rows       — dataset array (sampleSales or uploaded CSV)
 *   onAdd      — (chartConfig) => result   called when adding a new chart
 *   editConfig — existing chart config to edit (null/undefined = add mode)
 *   onSave     — (chartConfig) => void      called when saving an edit
 */
export default function SentenceBuilder({ open, onClose, rows, onAdd, editConfig, onSave }) {
  const [config,   setConfig]   = useState(EMPTY)
  const [addError, setAddError] = useState(null)

  const columns    = useMemo(() => classifyColumns(rows), [rows])
  const measures   = useMemo(() => getMeasures(columns),   [columns])
  const dimensions = useMemo(() => getDimensions(columns), [columns])

  const isEditing = Boolean(editConfig)

  // On open: pre-fill from the chart being edited, or from the first
  // available measure + dimension when adding a new chart.
  useEffect(() => {
    if (!open) return
    setAddError(null)
    if (editConfig) {
      setConfig({ ...EMPTY, ...editConfig, splitBy: editConfig.splitBy ?? null })
    } else {
      setConfig({
        ...EMPTY,
        measure: measures[0]?.col  ?? '',
        groupBy: dimensions[0]?.col ?? '',
      })
    }
  }, [open])  // eslint-disable-line react-hooks/exhaustive-deps

  const update = (key, val) => { setAddError(null); setConfig(c => ({ ...c, [key]: val })) }

  const isReady       = Boolean(config.measure && config.groupBy)
  const isTable       = config.type === 'table'
  const resolvedTitle = config.title || (isReady ? autoTitle(config, columns) : '')

  const handleAdd = () => {
    if (!isReady) return
    const finalConfig = {
      ...config,
      id:    editConfig?.id ?? `chart-${Date.now()}`,
      title: resolvedTitle || autoTitle(config, columns),
    }
    if (isEditing) {
      onSave?.(finalConfig)
      onClose()
      return
    }
    const result = onAdd(finalConfig)
    if (result?.added === false) {
      setAddError(result.message)
    } else {
      onClose()
    }
  }

  const handleSuggestion = (s) => {
    setConfig(c => ({
      ...c,
      ...s.config,
      title: s.title,
    }))
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl flex flex-col max-h-[92vh] overflow-hidden">

        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-stone-100 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-stone-900 leading-tight">{isEditing ? 'Edit chart' : 'Add a chart'}</h2>
            <p className="text-sm text-stone-500 mt-0.5">Describe what you want to see — no SQL, no code</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg p-1.5 transition-colors cursor-pointer mt-0.5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body — left + right panels */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* ── Left panel ─────────────────────────────────────────────── */}
          <div className="w-[380px] shrink-0 flex flex-col gap-5 px-6 py-5 border-r border-stone-100 overflow-y-auto">

            {/* Sentence box */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4">
              <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-3">
                Build your chart
              </p>

              {/* Line 1: Show me [agg] [measure] by [groupBy] as a [type] */}
              <div className="flex items-center flex-wrap gap-x-2 gap-y-2.5">
                <span className="text-stone-600 font-medium text-sm">Show me</span>
                <AggPicker value={config.agg} onChange={v => update('agg', v)} />
                <span className="text-stone-600 font-medium text-sm">of</span>
                <FieldDropdown
                  value={config.measure}
                  onChange={v => update('measure', v)}
                  options={measures}
                  placeholder="what to measure"
                  color="indigo"
                />
                {!isTable && (
                  <>
                    <span className="text-stone-600 font-medium text-sm">by</span>
                    <FieldDropdown
                      value={config.groupBy}
                      onChange={v => update('groupBy', v)}
                      options={dimensions}
                      placeholder="how to group it"
                      color="violet"
                    />
                  </>
                )}
                <span className="text-stone-600 font-medium text-sm">as a</span>
                <ChartTypePicker value={config.type} onChange={v => update('type', v)} />
              </div>

              {/* Line 2: split by (optional) */}
              {!isTable && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-stone-200">
                  {config.splitBy !== null ? (
                    <>
                      <span className="text-stone-500 text-sm">Split by</span>
                      <FieldDropdown
                        value={config.splitBy}
                        onChange={v => update('splitBy', v)}
                        options={dimensions}
                        placeholder="choose column"
                        color="rose"
                        nullable
                        onClear={() => update('splitBy', null)}
                      />
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => update('splitBy', dimensions[1]?.col ?? dimensions[0]?.col ?? '')}
                      className="text-xs text-stone-400 hover:text-indigo-500 border border-dashed border-stone-300 hover:border-indigo-300 rounded-lg px-3 py-1.5 transition-all cursor-pointer"
                    >
                      + Optional: split by a second column
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5 block">
                Chart title
              </label>
              <input
                type="text"
                value={config.title}
                onChange={e => update('title', e.target.value)}
                placeholder={isReady ? autoTitle(config, columns) : 'e.g. Revenue by Region'}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition"
              />
            </div>

            {/* Suggestions */}
            <div className="flex-1">
              <SuggestionsPanel columns={columns} onUse={handleSuggestion} />
            </div>
          </div>

          {/* ── Right panel: live preview ───────────────────────────────── */}
          <div className="flex-1 min-w-0 flex flex-col px-6 py-5">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                Live preview
              </p>
              {isReady && (
                <p className="text-xs text-stone-400 italic">{resolvedTitle}</p>
              )}
            </div>
            <div className="flex-1 min-h-0 bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden">
              <LivePreview rows={rows} config={config} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-stone-100 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => { setConfig({ ...EMPTY, measure: measures[0]?.col ?? '', groupBy: dimensions[0]?.col ?? '' }); setAddError(null) }}
            className="text-sm text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
          >
            Reset
          </button>
          <div className="flex items-center gap-3">
            {addError && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><circle cx="12" cy="16" r="0.5" fill="currentColor" />
                </svg>
                {addError}
              </div>
            )}
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!isReady}>
              {isEditing ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              )}
              {isEditing ? 'Save changes' : 'Add to dashboard'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
