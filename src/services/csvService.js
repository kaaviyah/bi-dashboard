// CSV parsing lives here. Wraps PapaParse and translates its technical errors
// into plain business language for the Data Manager. Components never see raw
// PapaParse output.

import Papa from 'papaparse'
import { classifyColumns, looksNumeric, looksDate } from '../utils/columnClassifier.js'

function isBlank(v) {
  return v === null || v === undefined || String(v).trim() === ''
}

// Spot-check cell values against their detected column type and surface up to a
// handful of plain-language issues (missing dates, non-numeric numbers, …).
// Non-blocking — the user can still use the data or go fix their file.
function validateCells(rows, columns) {
  const msgs = []
  const MAX  = 10
  for (let i = 0; i < rows.length && msgs.length < MAX; i++) {
    const line = i + 2  // +1 for the header row, +1 for 1-based counting
    for (const c of columns) {
      if (msgs.length >= MAX) break
      const v = rows[i][c.col]
      if (c.type === 'date') {
        if (isBlank(v))          msgs.push(`Row ${line} — the ${c.label} looks missing.`)
        else if (!looksDate(v))  msgs.push(`Row ${line} — the ${c.label} "${v}" doesn't look like a date.`)
      } else if (c.type === 'number') {
        if (isBlank(v))            msgs.push(`Row ${line} — ${c.label} looks missing.`)
        else if (!looksNumeric(v)) msgs.push(`Row ${line} — ${c.label} "${v}" doesn't look like a number.`)
      }
    }
  }
  return msgs
}

// PapaParse reports rows 0-indexed and excluding the header line. Add 2 to get
// the line number a person would see if they opened the file in a spreadsheet.
function lineNumber(err) {
  return typeof err.row === 'number' ? err.row + 2 : null
}

// Turn a PapaParse error into a sentence a non-technical user can act on.
function humanizeError(err) {
  const line = lineNumber(err)
  switch (err.code) {
    case 'TooManyFields':
      return `Row ${line} has more values than there are columns — look for an extra comma.`
    case 'TooFewFields':
      return `Row ${line} is missing some values — look for a missing comma.`
    case 'MissingQuotes':
    case 'InvalidQuotes':
      return `Row ${line} has a quote that isn't closed — check the text in that row.`
    default:
      return line
        ? `We couldn't read row ${line}. Please double-check that line.`
        : (err.message || "We couldn't read part of this file.")
  }
}

/**
 * Parse a CSV File into { rows, columns, errors, fileName }.
 * Always resolves (never rejects) — errors are returned as friendly strings.
 */
export function parseCsvFile(file) {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,        // numeric cells become real numbers
      skipEmptyLines: 'greedy',   // ignore blank lines
      transformHeader: h => h.trim(),
      complete: (results) => {
        const rows   = (results.data || []).filter(r => Object.keys(r).length > 0)
        const errors = (results.errors || []).map(humanizeError)

        if (!rows.length) {
          resolve({
            rows: [], columns: [], fileName: file.name,
            errors: errors.length ? errors : ["This file doesn't seem to have any rows — is it empty?"],
          })
          return
        }
        if (!Object.keys(rows[0]).length) {
          resolve({ rows: [], columns: [], fileName: file.name, errors: ["We couldn't find any column headers in the first row."] })
          return
        }

        const columns    = classifyColumns(rows)
        const cellIssues = validateCells(rows, columns)
        resolve({ rows, columns, errors: [...errors, ...cellIssues], fileName: file.name })
      },
      error: (err) => {
        resolve({ rows: [], columns: [], fileName: file.name, errors: [`We couldn't read this file: ${err.message}`] })
      },
    })
  })
}
