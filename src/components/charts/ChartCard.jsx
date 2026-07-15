import { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Card from '../ui/Card.jsx'
import Dropdown from '../ui/Dropdown.jsx'
import PlotlyChart from './PlotlyChart.jsx'
import { aggregateData, TABLE_HEADER_HEIGHT, TABLE_ROW_HEIGHT } from '../../services/chartDataService.js'
import useFilterStore from '../../stores/filterStore.js'

// ─── Icons ────────────────────────────────────────────────────────────────────

function KebabIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="5"  r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  )
}

function DragHandle() {
  return (
    <div className="drag-handle cursor-grab active:cursor-grabbing text-stone-300 hover:text-stone-400 transition-colors shrink-0 mr-1 select-none" title="Drag to reorder">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="9"  cy="5"  r="1.5" /><circle cx="15" cy="5"  r="1.5" />
        <circle cx="9"  cy="12" r="1.5" /><circle cx="15" cy="12" r="1.5" />
        <circle cx="9"  cy="19" r="1.5" /><circle cx="15" cy="19" r="1.5" />
      </svg>
    </div>
  )
}

function ExpandIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
    </svg>
  )
}

function CollapseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" />
      <line x1="10" y1="14" x2="3" y2="21" /><line x1="21" y1="3" x2="14" y2="10" />
    </svg>
  )
}

// ─── Sort + reorder header ────────────────────────────────────────────────────

function SortHeader({ headers, widths, totalWidth, sortCol, sortDir, onSort, onReorder }) {
  const [dragFrom, setDragFrom] = useState(null)
  const [dragOver, setDragOver] = useState(null)
  // Custom tooltip (native `title` is suppressed by the draggable cells in Chrome).
  // Only shown when the label is actually clipped by its column width.
  const [tip, setTip] = useState(null)

  const showTip = (e, label) => {
    const el = e.currentTarget
    if (el.scrollWidth > el.clientWidth + 1) {
      const r = el.getBoundingClientRect()
      setTip({ label, x: r.left, y: r.bottom + 6 })
    }
  }

  return (
    // height matches makeTable's header.height (TABLE_HEADER_HEIGHT) and each
    // column uses the SAME pixel width Plotly uses, so borders line up exactly.
    <div
      className="flex shrink-0 bg-stone-100 border-b border-stone-200"
      style={{ height: TABLE_HEADER_HEIGHT, width: totalWidth, minWidth: totalWidth }}
    >
      {headers.map((h, i) => {
        const active    = sortCol === i
        const dragging  = dragFrom === i
        const dropZone  = dragOver === i && dragFrom !== null && dragFrom !== i

        return (
          <div
            key={i}
            draggable
            onDragStart={() => setDragFrom(i)}
            onDragOver={e  => { e.preventDefault(); setDragOver(i) }}
            onDrop={() => {
              if (dragFrom !== null && dragFrom !== i) onReorder(dragFrom, i)
              setDragFrom(null); setDragOver(null)
            }}
            onDragEnd={() => { setDragFrom(null); setDragOver(null) }}
            onClick={() => onSort(i)}
            style={{ width: widths?.[i] ?? 100, minWidth: widths?.[i] ?? 100, flex: '0 0 auto' }}
            className={`flex items-center justify-between gap-1 px-3 h-full text-xs font-semibold
              cursor-grab active:cursor-grabbing select-none text-left transition-colors
              border-r border-stone-200 last:border-r-0
              ${active   ? 'text-indigo-600 bg-indigo-50/80' : 'text-stone-700 hover:bg-stone-200/60'}
              ${dragging  ? 'opacity-40' : ''}
              ${dropZone  ? 'bg-indigo-100 border-l-2 border-l-indigo-400' : ''}`}
          >
            <span
              className="truncate"
              onMouseEnter={e => showTip(e, h)}
              onMouseLeave={() => setTip(null)}
            >
              {h}
            </span>
            <span className="shrink-0 text-[10px] leading-none">
              {active
                ? (sortDir === 'asc' ? '▲' : '▼')
                : <span className="text-stone-400">↕</span>}
            </span>
          </div>
        )
      })}

      {/* full-label tooltip, portaled so the scroll container can't clip it */}
      {tip && createPortal(
        <div
          style={{ position: 'fixed', left: tip.x, top: tip.y, zIndex: 10000 }}
          className="pointer-events-none px-2.5 py-1.5 rounded-lg bg-stone-800 text-white text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {tip.label}
        </div>,
        document.body,
      )}
    </div>
  )
}

// ─── Table view (header overlay + Plotly cells sharing one width system) ───────

/**
 * Renders a sortable/reorderable table. The key correctness property: the React
 * header and the Plotly cells are driven by the SAME array of integer pixel
 * widths, and the Plotly plot is locked to their sum. No autosize, no dueling
 * proportional layouts — so column borders line up exactly, always.
 */
function TableView({ traces, headers, weights, paperBg, sortCol, sortDir, onSort, onReorder }) {
  const scrollRef = useRef(null)
  const [availWidth, setAvailWidth] = useState(0)

  useEffect(() => {
    const el = scrollRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const update = () => setAvailWidth(el.clientWidth)
    const ro = new ResizeObserver(update)
    ro.observe(el)
    update()
    return () => ro.disconnect()
  }, [])

  const rowCount     = traces?.[0]?.cells?.values?.[0]?.length ?? 0
  const naturalTotal = (weights ?? []).reduce((a, b) => a + b, 0) || 1

  // Integer pixel widths shared by header + Plotly. If the natural total fits,
  // scale columns up to fill the viewport; otherwise keep natural (and scroll).
  const pxWidths = useMemo(() => {
    const base = (weights ?? []).map(w => w || 1)
    if (!base.length || !availWidth || naturalTotal >= availWidth) return base
    const scale  = availWidth / naturalTotal
    const scaled = base.map(w => Math.floor(w * scale))
    const used   = scaled.reduce((a, b) => a + b, 0)
    scaled[scaled.length - 1] += availWidth - used  // absorb rounding remainder
    return scaled
  }, [weights, availWidth, naturalTotal])

  const tableWidth = pxWidths.reduce((a, b) => a + b, 0)
  const plotHeight = TABLE_HEADER_HEIGHT + rowCount * TABLE_ROW_HEIGHT + 4
  const rowsHeight = plotHeight - TABLE_HEADER_HEIGHT

  const plotTraces = useMemo(
    () => traces.map(t => (t.type === 'table' ? { ...t, columnwidth: pxWidths } : t)),
    [traces, pxWidths]
  )
  const plotLayout = useMemo(
    () => ({ autosize: false, width: tableWidth, height: plotHeight, margin: { l: 0, r: 0, t: 0, b: 0 }, paper_bgcolor: paperBg ?? 'rgba(0,0,0,0)' }),
    [tableWidth, plotHeight, paperBg]
  )

  return (
    <div className="h-full min-h-0 flex flex-col overflow-hidden">
      {/* single scroll region: scrolls X (wide tables) and Y (tall tables) */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-auto table-scroll">
        {/* content sized to the exact table width so header + cells share it */}
        <div className="relative" style={{ width: tableWidth, minWidth: tableWidth }}>
          {/* sticky header: pinned on vertical scroll, moves with cells on horizontal */}
          <div className="sticky top-0 z-20">
            <SortHeader
              headers={headers}
              widths={pxWidths}
              totalWidth={tableWidth}
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={onSort}
              onReorder={onReorder}
            />
          </div>
          {/* clip wrapper hides Plotly's (invisible) header band; cells sit flush below */}
          <div className="relative overflow-hidden" style={{ height: rowsHeight }}>
            <div style={{ position: 'absolute', top: -TABLE_HEADER_HEIGHT, left: 0, right: 0, height: plotHeight }}>
              <PlotlyChart traces={plotTraces} layout={plotLayout} staticWidth plotlyConfig={{ staticPlot: true }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Table trace helpers ──────────────────────────────────────────────────────

// Reorder columns (cell arrays) — header ordering is handled separately
function reorderCells(traces, from, to) {
  return traces.map(t =>
    t.type === 'table'
      ? { ...t, cells: { ...t.cells, values: (() => { const v = [...t.cells.values]; const [x] = v.splice(from, 1); v.splice(to, 0, x); return v })() } }
      : t
  )
}

// Sort rows by a given column index
function sortTraceRows(traces, colIdx, dir) {
  if (colIdx === null || !traces?.[0]) return traces
  const t   = traces[0]
  const vals = t.cells.values
  const n   = vals[0]?.length ?? 0
  const idx = Array.from({ length: n }, (_, i) => i)
  idx.sort((a, b) => {
    const va = vals[colIdx][a], vb = vals[colIdx][b]
    const na = parseFloat(String(va).replace(/,/g, ''))
    const nb = parseFloat(String(vb).replace(/,/g, ''))
    const cmp = !isNaN(na) && !isNaN(nb) ? na - nb : String(va).localeCompare(String(vb))
    return dir === 'asc' ? cmp : -cmp
  })
  return [{ ...t, cells: { ...t.cells, values: vals.map(col => idx.map(i => col[i])) } }]
}

// Reorder columns (headers, weights, cell arrays) by moving fromIdx → toIdx
function reorderColumns(traces, headers, weights, from, to) {
  const move = (arr) => {
    const next = [...arr]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    return next
  }
  const newHeaders = move(headers)
  const newWeights = move(weights)
  const newTraces  = traces.map(t =>
    t.type === 'table'
      ? { ...t, cells: { ...t.cells, values: move(t.cells.values) } }
      : t
  )
  return { newTraces, newHeaders, newWeights }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ChartCard({ title, chartConfig, rows, editMode, onEdit, onDuplicate, onDelete }) {
  const { dateRange, regions, channels } = useFilterStore()
  const [fullscreen,  setFullscreen]  = useState(false)
  const [hasOverflow, setHasOverflow] = useState(false)
  const [showAllCols, setShowAllCols] = useState(false)
  const [sortState,   setSortState]   = useState({ col: null, dir: 'asc' })
  // columnOrder tracks user-reordered column indices into the original trace
  const [colOrderState, setColOrderState] = useState(null)
  const chartAreaRef = useRef(null)

  const isTable = chartConfig.type === 'table'

  const effectiveConfig = useMemo(() => {
    if (!isTable || !showAllCols) return chartConfig
    return { ...chartConfig, columns: Object.keys(rows[0] || {}) }
  }, [chartConfig, isTable, showAllCols, rows])

  // Reset sort + order whenever the underlying config changes
  useEffect(() => {
    setSortState({ col: null, dir: 'asc' })
    setColOrderState(null)
  }, [effectiveConfig])

  const { traces, layout } = useMemo(
    () => aggregateData(rows, effectiveConfig, { dateRange, regions, channels }),
    [rows, effectiveConfig, dateRange, regions, channels]
  )

  // Base column metadata extracted from traces
  const baseHeaders = useMemo(
    () => traces[0]?.header?.values?.map(v => String(v).replace(/<\/?b>/g, '')) ?? [],
    [traces]
  )
  const baseWeights = useMemo(
    () => traces[0]?.columnwidth ?? baseHeaders.map(() => 100),
    [traces, baseHeaders]
  )

  // Apply column order (reordering) on top of base
  const colHeaders = useMemo(() => {
    if (!colOrderState) return baseHeaders
    return colOrderState.map(i => baseHeaders[i])
  }, [baseHeaders, colOrderState])

  const colWeights = useMemo(() => {
    if (!colOrderState) return baseWeights
    return colOrderState.map(i => baseWeights[i])
  }, [baseWeights, colOrderState])

  // Build display traces: apply column order + sort.
  // Plotly's built-in header stays in the SVG — the React SortHeader overlays on top of it.
  const displayTraces = useMemo(() => {
    if (!isTable) return traces
    let t = traces
    if (colOrderState) {
      t = t.map(tr =>
        tr.type === 'table'
          ? { ...tr, cells: { ...tr.cells, values: colOrderState.map(i => tr.cells.values[i]) } }
          : tr
      )
    }
    return sortState.col !== null ? sortTraceRows(t, sortState.col, sortState.dir) : t
  }, [traces, isTable, colOrderState, sortState])

  const handleSort = useCallback((colIdx) => {
    setSortState(prev => {
      if (prev.col === colIdx) {
        if (prev.dir === 'asc')  return { col: colIdx, dir: 'desc' }
        if (prev.dir === 'desc') return { col: null,   dir: 'asc'  }
      }
      return { col: colIdx, dir: 'asc' }
    })
  }, [])

  const handleReorder = useCallback((from, to) => {
    // Build the new order array over the current order
    setColOrderState(prev => {
      const current = prev ?? baseHeaders.map((_, i) => i)
      const next    = [...current]
      const [item]  = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
    // Reset sort — column indices have shifted
    setSortState({ col: null, dir: 'asc' })
  }, [baseHeaders])

  // Natural (unscaled) total table width — used to decide when to offer fullscreen
  const naturalTableWidth = useMemo(
    () => (colWeights ?? []).reduce((a, b) => a + (b || 0), 0),
    [colWeights]
  )

  // Show the fullscreen button when the table can't fit the card width
  useEffect(() => {
    if (!isTable) { setHasOverflow(false); return }
    const el = chartAreaRef.current
    if (!el) return
    const check = () => setHasOverflow(el.clientWidth < naturalTableWidth - 1)
    const ro = new ResizeObserver(check)
    ro.observe(el)
    check()
    return () => ro.disconnect()
  }, [isTable, naturalTableWidth])

  useEffect(() => {
    if (!fullscreen) return
    const fn = (e) => { if (e.key === 'Escape') setFullscreen(false) }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [fullscreen])
  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      <Card className="p-4 flex flex-col h-full">
        {/* Card header */}
        <div className="flex items-center justify-between mb-3 shrink-0">
          {editMode && <DragHandle />}
          <h3 className="text-sm font-semibold text-stone-800 truncate flex-1">{title}</h3>

          <div className="flex items-center gap-0.5 ml-2 shrink-0">
            {isTable && (
              <button type="button"
                onClick={() => { setShowAllCols(v => !v); setSortState({ col: null, dir: 'asc' }); setColOrderState(null) }}
                title={showAllCols ? 'Show summary' : 'Show all columns'}
                className={`text-xs font-medium px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                  showAllCols ? 'bg-indigo-50 text-indigo-600 border-indigo-200' : 'text-stone-400 border-stone-200 hover:text-stone-600 hover:border-stone-300'
                }`}>
                {showAllCols ? 'Summary' : 'All cols'}
              </button>
            )}
            {isTable && hasOverflow && (
              <button type="button" onClick={() => setFullscreen(true)} title="Fullscreen"
                className="text-stone-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg p-1.5 transition-colors cursor-pointer">
                <ExpandIcon />
              </button>
            )}
            <Dropdown
              trigger={
                <button type="button" className="text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg p-1.5 transition-colors cursor-pointer">
                  <KebabIcon />
                </button>
              }
              items={[
                { label: 'Edit',      onClick: onEdit },
                { label: 'Duplicate', onClick: onDuplicate },
                { divider: true },
                { label: 'Delete',    onClick: onDelete, danger: true },
              ]}
              align="right"
            />
          </div>
        </div>

        <div ref={chartAreaRef} className="flex-1 min-h-0 overflow-hidden">
          {isTable
            ? <TableView
                traces={displayTraces}
                headers={colHeaders}
                weights={colWeights}
                sortCol={sortState.col}
                sortDir={sortState.dir}
                onSort={handleSort}
                onReorder={handleReorder}
              />
            : <PlotlyChart traces={displayTraces} layout={layout} />
          }
        </div>
      </Card>

      {/* Fullscreen portal */}
      {fullscreen && createPortal(
        <div className="fixed inset-0 z-[9999] bg-white flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 shrink-0">
            <div>
              <h2 className="text-base font-semibold text-stone-900">{title}</h2>
              <p className="text-xs text-stone-400 mt-0.5">Press Esc to close</p>
            </div>
            <button type="button" onClick={() => setFullscreen(false)}
              className="text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl p-2 transition-colors cursor-pointer" title="Close (Esc)">
              <CollapseIcon />
            </button>
          </div>
          <div className="flex-1 min-h-0 px-6 pb-6 flex flex-col overflow-hidden">
            <TableView
              traces={displayTraces}
              headers={colHeaders}
              weights={colWeights}
              sortCol={sortState.col}
              sortDir={sortState.dir}
              onSort={handleSort}
              onReorder={handleReorder}
            />
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
