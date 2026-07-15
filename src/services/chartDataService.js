// ALL aggregation lives here. Components call these functions; no math in JSX.

const COLORS = ['#6366F1', '#FB7185', '#34D399', '#FBBF24', '#38BDF8', '#A78BFA']

// Table geometry — shared with ChartCard so the React header overlay lines up
// exactly with Plotly's (invisible) header band and rows. Must stay in sync.
export const TABLE_HEADER_HEIGHT = 50 // px reserved for Plotly's header row
export const TABLE_ROW_HEIGHT    = 44  // px per data row (cells.height)


// ─── Filters ────────────────────────────────────────────────────────────────

function applyFilters(rows, filters) {
  if (!filters || !Object.keys(filters).length) return rows
  return rows.filter(row => {
    if (filters.dateRange?.from && row.date < filters.dateRange.from) return false
    if (filters.dateRange?.to   && row.date > filters.dateRange.to)   return false
    if (filters.regions?.length  && !filters.regions.includes(row.region))   return false
    if (filters.channels?.length && !filters.channels.includes(row.channel)) return false
    return true
  })
}

// ─── Aggregation helpers ─────────────────────────────────────────────────────

function aggregateValues(values, method = 'sum') {
  if (!values.length) return 0
  if (method === 'count') return values.length
  if (method === 'avg')   return values.reduce((a, b) => a + b, 0) / values.length
  return values.reduce((a, b) => a + b, 0)  // sum
}

function getKey(row, col, dateGranularity) {
  if (dateGranularity === 'month' && col === 'date') return row[col].slice(0, 7)
  return String(row[col])
}

function groupRows(rows, col, dateGranularity) {
  const map = {}
  rows.forEach(row => {
    const k = getKey(row, col, dateGranularity)
    if (!map[k]) map[k] = []
    map[k].push(row)
  })
  return map
}

// ─── Trace builders ──────────────────────────────────────────────────────────

function buildXYTrace(type, x, y, name, color) {
  if (type === 'line') {
    return {
      type: 'scatter', mode: 'lines+markers',
      x, y, name,
      line:   { color, width: 2.5 },
      marker: { color, size: 5 },
    }
  }
  if (type === 'area') {
    return {
      type: 'scatter', mode: 'lines', fill: 'tozeroy',
      x, y, name,
      line:      { color, width: 2 },
      fillcolor: `${color}22`,
    }
  }
  // default: bar
  return { type: 'bar', x, y, name, marker: { color } }
}

function buildLayout({ isPie = false, showLegend = false, barmode } = {}) {
  const layout = {
    autosize: true,
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor:  'rgba(0,0,0,0)',
    font: { family: 'Inter, system-ui, sans-serif', size: 11, color: '#78716C' },
    margin: isPie
      ? { l: 10, r: 10, t: 10, b: 10 }
      : { l: 50, r: 24, t: 10, b: 56 },
    showlegend: showLegend,
    legend: { orientation: 'h', y: -0.28, font: { size: 11 } },
    xaxis: {
      gridcolor: '#F5F5F4', linecolor: '#E7E5E4',
      zeroline: false, tickfont: { size: 10 },
      automargin: true,
    },
    yaxis: {
      gridcolor: '#F5F5F4', linecolor: '#E7E5E4',
      zeroline: false, tickfont: { size: 10 }, tickformat: ',.0f',
      automargin: true,
    },
    colorway: COLORS,
    bargap: 0.35,
    hovermode: 'closest',
  }
  if (barmode) layout.barmode = barmode
  return layout
}

// ─── Table builder ───────────────────────────────────────────────────────────

function colLabel(col) {
  return col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

function colWidth(col, sample) {
  if (col === 'date') return 110
  if (['region', 'channel'].includes(col)) return 80
  if (['country', 'customer_segment'].includes(col)) return 110
  if (['product_category', 'product_name', 'sales_rep'].includes(col)) return 130
  if (typeof sample === 'number') return 100
  return 100
}

function makeTable(headers, cellArrays, widths) {
  const totalWidth = widths.reduce((a, b) => a + b, 0)
  // A half-grid card is ~600 px. If the natural column total fits, let Plotly
  // fill the container (autosize). Only lock to a fixed width when the table
  // genuinely needs to overflow and scroll.
  const needsScroll = totalWidth > 500
  return {
    traces: [{
      type: 'table',
      columnwidth: widths,
      header: {
        // Values kept so ChartCard can read column names for the React SortHeader.
        // Header is invisible (transparent, zero-size font) but reserves a KNOWN
        // height so the React overlay can be pulled up to cover it exactly.
        values: headers.map(h => `<b>${h}</b>`),
        fill:   { color: 'rgba(0,0,0,0)' },
        font:   { family: 'Inter, system-ui, sans-serif', size: 0, color: 'transparent' },
        align:  'left',
        height: TABLE_HEADER_HEIGHT,
        line:   { width: 0, color: 'transparent' },
      },
      cells: {
        values: cellArrays,
        fill:   { color: [['white', '#FAFAF9']] },
        font:   { family: 'Inter, system-ui, sans-serif', size: 12, color: '#44403C' },
        align:  'left',
        height: TABLE_ROW_HEIGHT,
        line:   { width: 1, color: '#F5F5F4' },
      },
    }],
    layout: {
      autosize: !needsScroll,
      ...(needsScroll ? { width: totalWidth } : {}),
      paper_bgcolor: 'rgba(0,0,0,0)',
      margin: { l: 0, r: 0, t: 0, b: 0 },
    },
  }
}

function buildTableTraces(rows, chartConfig) {
  const { measure, groupBy: groupByCol, splitBy, agg = 'sum', dateGranularity, columns } = chartConfig
  const sample = rows[0] || {}

  // ── Explicit column list → raw rows ──────────────────────────────────────
  if (columns?.length) {
    const displayed = rows.slice(0, 50)
    return makeTable(
      columns.map(colLabel),
      columns.map(c => displayed.map(r => typeof r[c] === 'number' ? r[c].toLocaleString() : (r[c] ?? ''))),
      columns.map(c => colWidth(c, sample[c])),
    )
  }

  // ── Aggregated table: measure + groupBy (same logic as bar/line) ──────────
  if (measure && groupByCol) {
    const aggLabel = { sum: 'Total', avg: 'Average', count: 'Count' }[agg] ?? 'Total'
    const allKeys  = [...new Set(rows.map(r => getKey(r, groupByCol, dateGranularity)))].sort()

    if (splitBy) {
      // Pivot: groupBy column + one column per split value
      const splitVals  = [...new Set(rows.map(r => r[splitBy]))].sort()
      const headers    = [colLabel(groupByCol), ...splitVals.map(v => `${v}`)]
      const cellArrays = [
        allKeys,
        ...splitVals.map(sv => {
          const subset  = rows.filter(r => r[splitBy] === sv)
          const grouped = groupRows(subset, groupByCol, dateGranularity)
          return allKeys.map(k =>
            aggregateValues((grouped[k] || []).map(r => Number(r[measure]) || 0), agg).toLocaleString()
          )
        }),
      ]
      const widths = [colWidth(groupByCol, sample[groupByCol]), ...splitVals.map(() => 100)]
      return makeTable(headers, cellArrays, widths)
    }

    // Simple 2-column: groupBy | aggLabel Measure
    const grouped = groupRows(rows, groupByCol, dateGranularity)
    const values  = allKeys.map(k =>
      aggregateValues(grouped[k].map(r => Number(r[measure]) || 0), agg).toLocaleString()
    )
    return makeTable(
      [colLabel(groupByCol), `${aggLabel} ${colLabel(measure)}`],
      [allKeys, values],
      [colWidth(groupByCol, sample[groupByCol]), 140],
    )
  }

  // ── Fallback: first 6 columns of raw data ─────────────────────────────────
  const cols      = Object.keys(sample).slice(0, 6)
  const displayed = rows.slice(0, 50)
  return makeTable(
    cols.map(colLabel),
    cols.map(c => displayed.map(r => typeof r[c] === 'number' ? r[c].toLocaleString() : (r[c] ?? ''))),
    cols.map(c => colWidth(c, sample[c])),
  )
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Main aggregation entry point.
 * Returns { traces, layout } ready to pass to <PlotlyChart>.
 */
export function aggregateData(rows, chartConfig, filters = {}) {
  const {
    type,
    measure,
    groupBy: groupByCol,
    splitBy,
    agg          = 'sum',
    dateGranularity,
  } = chartConfig

  const data = applyFilters(rows, filters)

  if (type === 'table') return buildTableTraces(data, chartConfig)
  if (!groupByCol)       return { traces: [], layout: buildLayout() }

  const isPie  = type === 'pie' || type === 'donut'

  // ── No split ─────────────────────────────────────────────────────────────
  if (!splitBy) {
    const grouped = groupRows(data, groupByCol, dateGranularity)
    const keys    = Object.keys(grouped).sort()
    const values  = keys.map(k =>
      aggregateValues(grouped[k].map(r => Number(r[measure]) || 0), agg)
    )

    if (isPie) {
      return {
        traces: [{
          type: 'pie',
          labels: keys,
          values,
          hole:         type === 'donut' ? 0.45 : 0,
          marker:       { colors: COLORS },
          textinfo:     'label+percent',
          hovertemplate:'<b>%{label}</b><br>%{value:,.0f}<extra></extra>',
        }],
        layout: buildLayout({ isPie: true }),
      }
    }

    return {
      traces: [buildXYTrace(type, keys, values, measure, COLORS[0])],
      layout: buildLayout(),
    }
  }

  // ── With splitBy ──────────────────────────────────────────────────────────
  const splitVals = [...new Set(data.map(r => r[splitBy]))].sort()
  const allKeys   = [...new Set(data.map(r => getKey(r, groupByCol, dateGranularity)))].sort()

  const traces = splitVals.map((sv, i) => {
    const subset  = data.filter(r => r[splitBy] === sv)
    const grouped = groupRows(subset, groupByCol, dateGranularity)
    const values  = allKeys.map(k =>
      aggregateValues((grouped[k] || []).map(r => Number(r[measure]) || 0), agg)
    )
    return buildXYTrace(type, allKeys, values, sv, COLORS[i % COLORS.length])
  })

  // Bar charts with a split default to stacked (standard BI behaviour)
  const barmode = type === 'bar' ? 'stack' : undefined
  return { traces, layout: buildLayout({ showLegend: true, barmode }) }
}

/**
 * Computes the 4 KPI cards comparing the most recent 6 months to the prior 6 months.
 * Returns an array of { label, value, trend, format } objects.
 */
export function computeKpis(rows) {
  const midDate  = '2026-01-14'
  const current  = rows.filter(r => r.date >= midDate)
  const previous = rows.filter(r => r.date <  midDate)

  const sumOf = (arr, col) => arr.reduce((s, r) => s + (Number(r[col]) || 0), 0)
  const pct   = (cur, prev) => prev !== 0 ? ((cur - prev) / Math.abs(prev)) * 100 : 0

  const curRev  = sumOf(current,  'revenue')
  const prevRev = sumOf(previous, 'revenue')
  const curPro  = sumOf(current,  'profit')
  const prevPro = sumOf(previous, 'profit')
  const curUni  = sumOf(current,  'units_sold')
  const prevUni = sumOf(previous, 'units_sold')
  const curAov  = current.length  ? curRev  / current.length  : 0
  const prevAov = previous.length ? prevRev / previous.length : 0

  return [
    { label: 'Total Revenue',   value: curRev,  trend: pct(curRev,  prevRev),  format: 'currency' },
    { label: 'Total Profit',    value: curPro,  trend: pct(curPro,  prevPro),  format: 'currency' },
    { label: 'Units Sold',      value: curUni,  trend: pct(curUni,  prevUni),  format: 'number'   },
    { label: 'Avg Order Value', value: curAov,  trend: pct(curAov,  prevAov),  format: 'currency' },
  ]
}
