import { useState, useRef, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import useDataStore from '../stores/dataStore.js'
import useDashboardStore from '../stores/dashboardStore.js'
import { parseCsvFile } from '../services/csvService.js'
import { sampleSales } from '../data/sampleSales.js'
import { generateSuggestions, applyColumnTypes, TYPE_LABELS } from '../utils/columnClassifier.js'

const PAGE_SIZE = 50
const TYPE_OPTIONS = ['number', 'text', 'date']
const TYPE_DOT = { number: 'bg-indigo-400', text: 'bg-stone-400', date: 'bg-emerald-400' }

// ─── Icons ──────────────────────────────────────────────────────────────────

function UploadIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}

// ─── Column type dropdown ─────────────────────────────────────────────────────

function TypeSelect({ type, disabled, onChange }) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <span className={`w-1.5 h-1.5 rounded-full ${TYPE_DOT[type] ?? 'bg-stone-400'}`} />
      {disabled ? (
        <span className="text-xs font-medium text-stone-500">{TYPE_LABELS[type] ?? type}</span>
      ) : (
        <select
          value={type}
          onChange={e => onChange(e.target.value)}
          className="text-xs font-medium text-stone-700 bg-white border border-stone-200 rounded-lg px-2 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300"
        >
          {TYPE_OPTIONS.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
        </select>
      )}
    </div>
  )
}

// ─── Data preview table ───────────────────────────────────────────────────────

function PreviewTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-stone-100">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-stone-50">
            {columns.map(c => (
              <th key={c.col} className="text-left font-semibold text-stone-600 px-3 py-2.5 whitespace-nowrap border-b border-stone-200">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 ? 'bg-stone-50/40' : 'bg-white'}>
              {columns.map(c => (
                <td key={c.col} className="px-3 py-2 whitespace-nowrap text-stone-700 border-b border-stone-50">
                  {typeof row[c.col] === 'number' ? row[c.col].toLocaleString() : String(row[c.col] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DataManager() {
  const navigate      = useNavigate()
  const rows          = useDataStore(s => s.rows)
  const columns       = useDataStore(s => s.columns)
  const datasetName   = useDataStore(s => s.datasetName)
  const setDataset    = useDataStore(s => s.setDataset)
  const addChart      = useDashboardStore(s => s.addChart)

  const [staged,    setStaged]    = useState(null)   // { rows, columns, errors, fileName }
  const [overrides, setOverrides] = useState({})     // colName -> corrected type
  const [page,      setPage]      = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const [parsing,   setParsing]   = useState(false)
  const [notice,    setNotice]    = useState(null)
  const fileInputRef = useRef(null)

  const reviewing = Boolean(staged && staged.rows.length)

  // Columns currently shown — staged (with pending corrections) or active
  const viewCols = useMemo(() => {
    if (!reviewing) return columns
    return staged.columns.map(c => ({ ...c, type: overrides[c.col] ?? c.type }))
  }, [reviewing, staged, overrides, columns])

  const viewRows  = reviewing ? staged.rows : rows
  const pageCount = Math.max(1, Math.ceil(viewRows.length / PAGE_SIZE))
  const safePage  = Math.min(page, pageCount - 1)
  const pageRows  = viewRows.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)
  const rowStart  = viewRows.length ? safePage * PAGE_SIZE + 1 : 0
  const rowEnd    = Math.min((safePage + 1) * PAGE_SIZE, viewRows.length)

  const suggestions = useMemo(() => generateSuggestions(viewCols), [viewCols])

  // ── Upload handling ─────────────────────────────────────────────────────────
  const handleFiles = useCallback(async (fileList) => {
    const file = fileList?.[0]
    if (!file) return
    setNotice(null)
    if (!/\.csv$/i.test(file.name) && file.type !== 'text/csv') {
      setStaged({ rows: [], columns: [], errors: ['Please choose a .csv file — that format wasn’t recognised.'], fileName: file.name })
      setOverrides({}); setPage(0)
      return
    }
    setParsing(true)
    const result = await parseCsvFile(file)
    setParsing(false)
    setStaged(result)
    setOverrides({})
    setPage(0)
  }, [])

  const onDrop = (e) => { e.preventDefault(); setDragActive(false); handleFiles(e.dataTransfer.files) }
  const onDragOver = (e) => { e.preventDefault(); setDragActive(true) }
  const onDragLeave = (e) => { e.preventDefault(); setDragActive(false) }

  // ── Review actions ────────────────────────────────────────────────────────
  const applyStaged = () => {
    const cols    = viewCols
    const coerced = applyColumnTypes(staged.rows, cols)
    const name    = staged.fileName.replace(/\.csv$/i, '')
    setDataset(coerced, name, cols)
    setStaged(null); setOverrides({}); setPage(0)
    setNotice(`“${name}” is now your active dataset — ${coerced.length.toLocaleString()} rows ready to chart.`)
  }
  const discardStaged = () => { setStaged(null); setOverrides({}); setPage(0) }

  const resetToSample = () => {
    setDataset(sampleSales, 'Sample Sales')
    setPage(0)
    setNotice('Switched back to the sample sales dataset.')
  }

  const useSuggestion = (s) => {
    addChart('demo', { ...s.config, id: `chart-${Date.now()}`, title: s.title })
    navigate('/dashboard/demo')
  }

  const hasErrors = staged && staged.errors.length > 0

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Data Manager</h1>
          <p className="text-sm text-stone-500 mt-0.5">Bring your own CSV, or explore the sample data — no formatting rules to memorise.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge color="emerald">Active: {datasetName}</Badge>
          {datasetName !== 'Sample Sales' && (
            <button onClick={resetToSample} className="text-xs text-stone-400 hover:text-stone-600 font-medium transition-colors cursor-pointer">
              Reset to sample
            </button>
          )}
        </div>
      </div>

      {/* Success / info notice */}
      {notice && (
        <div className="flex items-center justify-between gap-3 mb-4 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="text-emerald-500 hover:text-emerald-700 cursor-pointer text-xs font-semibold">Dismiss</button>
        </div>
      )}

      {/* Upload dropzone */}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragEnter={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`rounded-2xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-all mb-5 ${
          dragActive ? 'border-indigo-400 bg-indigo-50/60' : 'border-stone-200 bg-white hover:border-indigo-300 hover:bg-stone-50'
        }`}
      >
        <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden"
          onChange={e => { handleFiles(e.target.files); e.target.value = '' }} />
        <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-3 transition-colors ${dragActive ? 'bg-indigo-100 text-indigo-500' : 'bg-indigo-50 text-indigo-400'}`}>
          <UploadIcon />
        </div>
        <p className="text-sm font-semibold text-stone-700">
          {parsing ? 'Reading your file…' : 'Drop a CSV here, or click to browse'}
        </p>
        <p className="text-xs text-stone-400 mt-1">We’ll detect your columns automatically — you can fix anything we get wrong.</p>
      </div>

      {/* Errors / warnings — amber (data still usable) vs rose (couldn't read file) */}
      {hasErrors && (
        <div className={`mb-5 rounded-2xl border px-4 py-3 ${reviewing ? 'border-amber-200 bg-amber-50' : 'border-rose-200 bg-rose-50'}`}>
          <div className={`flex items-center gap-2 font-semibold text-sm mb-1.5 ${reviewing ? 'text-amber-700' : 'text-rose-700'}`}>
            <AlertIcon /> {reviewing ? 'A few values look off — you can still use the data or fix your file' : "We couldn't read that file"}
          </div>
          <ul className={`list-disc list-inside space-y-0.5 text-sm pl-1 ${reviewing ? 'text-amber-700' : 'text-rose-600'}`}>
            {staged.errors.slice(0, 6).map((msg, i) => <li key={i}>{msg}</li>)}
            {staged.errors.length > 6 && <li>…and {staged.errors.length - 6} more.</li>}
          </ul>
          {!reviewing && (
            <button onClick={discardStaged} className="mt-2 text-xs font-semibold text-rose-500 hover:text-rose-700 cursor-pointer">Dismiss</button>
          )}
        </div>
      )}

      {/* Column detection + preview */}
      {viewRows.length > 0 && (
        <Card className="p-5">
          {/* Section header */}
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-stone-800">
                {reviewing ? `Preview of “${staged.fileName}”` : `${datasetName} preview`}
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                {viewCols.length} columns · {viewRows.length.toLocaleString()} rows
                {reviewing ? ' · review the detected types, then apply' : ''}
              </p>
            </div>
            {reviewing && (
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="secondary" size="sm" onClick={discardStaged}>Discard</Button>
                <Button size="sm" onClick={applyStaged}>Use this data</Button>
              </div>
            )}
          </div>

          {/* Detected columns */}
          <div className="mb-4">
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
              {reviewing ? 'Detected columns — correct any type below' : 'Columns'}
            </p>
            <div className="flex flex-wrap gap-2">
              {viewCols.map(c => (
                <div key={c.col} className="flex items-center gap-2 bg-stone-50 border border-stone-100 rounded-xl pl-3 pr-2 py-1.5">
                  <span className="text-xs font-medium text-stone-700">{c.label}</span>
                  <TypeSelect
                    type={c.type}
                    disabled={!reviewing}
                    onChange={t => setOverrides(o => ({ ...o, [c.col]: t }))}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Table preview */}
          <PreviewTable columns={viewCols} rows={pageRows} />

          {/* Pagination */}
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-stone-400">
              Showing rows {rowStart.toLocaleString()}–{rowEnd.toLocaleString()} of {viewRows.length.toLocaleString()}
            </p>
            {pageCount > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={safePage === 0}
                  className="text-xs font-medium px-2.5 py-1 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >← Prev</button>
                <span className="text-xs text-stone-500">Page {safePage + 1} of {pageCount}</span>
                <button
                  onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
                  disabled={safePage >= pageCount - 1}
                  className="text-xs font-medium px-2.5 py-1 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >Next →</button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Smart suggestions from the active dataset */}
      {!reviewing && suggestions.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-sm font-semibold text-stone-800">Charts you could build from this data</h2>
            <Badge color="violet">Smart suggestions</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => useSuggestion(s)}
                className="text-left flex items-center gap-3 px-4 py-3.5 bg-white border border-stone-100 hover:border-indigo-200 hover:bg-indigo-50/40 rounded-2xl transition-all duration-150 group cursor-pointer shadow-sm"
              >
                <span className="text-2xl shrink-0">{s.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800 truncate">{s.title}</p>
                  <p className="text-xs text-indigo-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">Build it →</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
