function colLabel(col) {
  return col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

export function looksNumeric(v) {
  if (typeof v === 'number') return Number.isFinite(v)
  if (typeof v !== 'string') return false
  const s = v.trim().replace(/[$€£¥,%\s]/g, '')
  return s !== '' && /^-?\d*\.?\d+$/.test(s)
}

export function looksDate(v) {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v.trim())
}

function isBlank(v) {
  return v === null || v === undefined || String(v).trim() === ''
}

export function classifyColumns(rows) {
  if (!rows.length) return []
  const sampleRows = rows.slice(0, 50)
  return Object.keys(rows[0]).map(col => {
    const values = []
    for (const r of sampleRows) {
      if (!isBlank(r[col])) values.push(r[col])
      if (values.length >= 15) break
    }
    let type = 'text'
    if (values.length) {
      const dateRatio = values.filter(looksDate).length / values.length
      const numRatio  = values.filter(looksNumeric).length / values.length
      if (dateRatio >= 0.7)      type = 'date'
      else if (numRatio >= 0.7)  type = 'number'
    }
    return { col, type, label: colLabel(col) }
  })
}

export function getMeasures(columns) {
  return columns.filter(c => c.type === 'number')
}

export function getDimensions(columns) {
  return columns.filter(c => c.type !== 'number')
}

export const TYPE_LABELS = { number: 'Number', text: 'Text', date: 'Date' }

export function applyColumnTypes(rows, columns) {
  return rows.map(row => {
    const out = {}
    for (const { col, type } of columns) {
      const v = row[col]
      if (type === 'number') {
        const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, ''))
        out[col] = Number.isFinite(n) ? n : 0
      } else {
        out[col] = v == null ? '' : String(v)
      }
    }
    return out
  })
}

export function generateSuggestions(columns) {
  const measures  = getMeasures(columns)
  const textDims  = columns.filter(c => c.type === 'text')
  const dateDims  = columns.filter(c => c.type === 'date')
  if (!measures.length) return []

  const primary = measures[0]
  const suggestions = []

  if (textDims[0]) {
    suggestions.push({
      title: `${primary.label} by ${textDims[0].label}`,
      emoji: '📊',
      config: { type: 'bar', measure: primary.col, groupBy: textDims[0].col, agg: 'sum' },
    })
  }
  if (dateDims[0]) {
    suggestions.push({
      title: `${primary.label} over time`,
      emoji: '📈',
      config: {
        type: 'line', measure: primary.col, groupBy: dateDims[0].col,
        dateGranularity: 'month', agg: 'sum',
      },
    })
  }
  const dim2 = textDims[1] ?? textDims[0]
  if (dim2) {
    suggestions.push({
      title: `${primary.label} breakdown`,
      emoji: '🥧',
      config: { type: 'pie', measure: primary.col, groupBy: dim2.col, agg: 'sum' },
    })
  }

  return suggestions.slice(0, 3)
}
