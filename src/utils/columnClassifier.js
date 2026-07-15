function colLabel(col) {
  return col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

/**
 * Inspects the first row of the dataset and classifies every column as
 * 'number', 'date', or 'text'. Returns an array of { col, type, label }.
 */
export function classifyColumns(rows) {
  if (!rows.length) return []
  const sample = rows[0]
  return Object.keys(sample).map(col => {
    const val = sample[col]
    let type = 'text'
    if (typeof val === 'number') {
      type = 'number'
    } else if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
      type = 'date'
    }
    return { col, type, label: colLabel(col) }
  })
}

/** Numeric columns — suitable as chart measures. */
export function getMeasures(columns) {
  return columns.filter(c => c.type === 'number')
}

/** Text + date columns — suitable as chart dimensions (groupBy / splitBy). */
export function getDimensions(columns) {
  return columns.filter(c => c.type !== 'number')
}

/**
 * Generates up to 3 smart chart suggestions from the classified columns.
 * Each suggestion is { title, emoji, config }.
 */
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
