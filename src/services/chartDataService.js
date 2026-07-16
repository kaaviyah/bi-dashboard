import { classifyColumns } from '../utils/columnClassifier.js'

const COLORS = ['#6366F1', '#FB7185', '#34D399', '#FBBF24', '#38BDF8', '#A78BFA']

export const TABLE_HEADER_HEIGHT = 50
export const TABLE_ROW_HEIGHT    = 44

function applyFilters(rows, filters) {
  if (!filters || !rows.length) return rows
  const { dateRange, dimensions } = filters

  const needDate = dateRange && (dateRange.from || dateRange.to)
  const dateCol  = needDate ? findDateCol(rows) : null
  const dimEntries = dimensions ? Object.entries(dimensions).filter(([, v]) => v && v.length) : []
  if (!dateCol && !dimEntries.length) return rows

  return rows.filter(row => {
    if (dateCol) {
      const v = String(row[dateCol] ?? '')
      if (dateRange.from && v < dateRange.from) return false
      if (dateRange.to   && v > dateRange.to)   return false
    }
    for (const [col, sel] of dimEntries) {
      if (!sel.includes(String(row[col]))) return false
    }
    return true
  })
}

function aggregateValues(values, method = 'sum') {
  if (!values.length) return 0
  if (method === 'count') return values.length
  if (method === 'avg')   return values.reduce((a, b) => a + b, 0) / values.length
  return values.reduce((a, b) => a + b, 0)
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
  const needsScroll = totalWidth > 500
  return {
    traces: [{
      type: 'table',
      columnwidth: widths,
      header: {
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

  if (columns?.length) {
    const displayed = rows.slice(0, 50)
    return makeTable(
      columns.map(colLabel),
      columns.map(c => displayed.map(r => typeof r[c] === 'number' ? r[c].toLocaleString() : (r[c] ?? ''))),
      columns.map(c => colWidth(c, sample[c])),
    )
  }

  if (measure && groupByCol) {
    const aggLabel = { sum: 'Total', avg: 'Average', count: 'Count' }[agg] ?? 'Total'
    const allKeys  = [...new Set(rows.map(r => getKey(r, groupByCol, dateGranularity)))].sort()

    if (splitBy) {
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

  const cols      = Object.keys(sample).slice(0, 6)
  const displayed = rows.slice(0, 50)
  return makeTable(
    cols.map(colLabel),
    cols.map(c => displayed.map(r => typeof r[c] === 'number' ? r[c].toLocaleString() : (r[c] ?? ''))),
    cols.map(c => colWidth(c, sample[c])),
  )
}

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

  const barmode = type === 'bar' ? 'stack' : undefined
  return { traces, layout: buildLayout({ showLegend: true, barmode }) }
}

const MONEY_RE = /(revenue|profit|cost|price|sales|amount|spend|value|budget|margin)/i
const RATE_RE  = /(percent|pct|\brate\b|ratio|ctr|\bavg\b|average)/i

function findDateCol(rows, columns) {
  const cols = columns?.length ? columns : classifyColumns(rows)
  const dateCol = cols.find(c => c.type === 'date')
  return dateCol ? dateCol.col : null
}

function splitByDate(rows, dateCol) {
  if (!dateCol) return null
  const dates = [...new Set(rows.map(r => String(r[dateCol])))].sort()
  if (dates.length < 2) return null
  const boundary = dates[Math.floor(dates.length / 2)]
  return {
    current:  rows.filter(r => String(r[dateCol]) >= boundary),
    previous: rows.filter(r => String(r[dateCol]) <  boundary),
  }
}

export function computeKpis(rows, columns) {
  if (!rows.length) return []
  const sample  = rows[0]
  const dateCol = findDateCol(rows, columns)
  const split   = splitByDate(rows, dateCol)

  const sumOf = (arr, col) => arr.reduce((s, r) => s + (Number(r[col]) || 0), 0)
  const avgOf = (arr, col) => (arr.length ? sumOf(arr, col) / arr.length : 0)
  const pct   = (cur, prev) => (prev !== 0 ? ((cur - prev) / Math.abs(prev)) * 100 : null)

  if ('revenue' in sample && 'units_sold' in sample) {
    const cur  = split?.current  ?? rows
    const prev = split?.previous ?? []
    const trend = (a, b) => (split ? pct(a, b) : null)
    const aov = (arr) => (arr.length ? sumOf(arr, 'revenue') / arr.length : 0)
    return [
      { label: 'Total Revenue',   value: sumOf(cur, 'revenue'),    trend: trend(sumOf(cur, 'revenue'),    sumOf(prev, 'revenue')),    format: 'currency' },
      { label: 'Total Profit',    value: sumOf(cur, 'profit'),     trend: trend(sumOf(cur, 'profit'),     sumOf(prev, 'profit')),     format: 'currency' },
      { label: 'Units Sold',      value: sumOf(cur, 'units_sold'), trend: trend(sumOf(cur, 'units_sold'), sumOf(prev, 'units_sold')), format: 'number'   },
      { label: 'Avg Order Value', value: aov(cur),                 trend: trend(aov(cur),                 aov(prev)),                 format: 'currency' },
    ]
  }

  const numericCols = (columns?.length ? columns : classifyColumns(rows)).filter(c => c.type === 'number')
  return numericCols.slice(0, 4).map(c => {
    const useAvg = RATE_RE.test(c.col) || RATE_RE.test(c.label)
    const agg    = useAvg ? avgOf : sumOf
    const curV   = agg(split?.current ?? rows, c.col)
    const prevV  = split ? agg(split.previous, c.col) : 0
    return {
      label:  `${useAvg ? 'Avg' : 'Total'} ${c.label}`,
      value:  curV,
      trend:  split ? pct(curV, prevV) : null,
      format: MONEY_RE.test(c.col) ? 'currency' : 'number',
    }
  })
}
