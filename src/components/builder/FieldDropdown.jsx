import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import useAnchoredMenu from '../ui/useAnchoredMenu.js'

const pillStyles = {
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100',
  violet: 'bg-violet-50 text-violet-600 border-violet-200 hover:bg-violet-100',
  rose:   'bg-rose-50   text-rose-500   border-rose-200   hover:bg-rose-100',
  amber:  'bg-amber-50  text-amber-600  border-amber-200  hover:bg-amber-100',
  emerald:'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100',
}

const typeColors = { number: 'text-indigo-400', date: 'text-amber-400', text: 'text-stone-400' }

/**
 * Sentence-UI pill that opens a searchable list of column options.
 * Props:
 *   value      — currently selected column key (string) or ''
 *   onChange   — (col) => void
 *   options    — [{ col, type, label }]
 *   placeholder— shown when nothing selected
 *   color      — pill colour key (indigo | violet | rose | amber | emerald)
 *   nullable   — show an × button to clear the value
 *   onClear    — () => void  (required when nullable)
 */
export default function FieldDropdown({
  value, onChange, options, placeholder,
  color = 'indigo', nullable = false, onClear,
}) {
  const { open, setOpen, rect, anchorRef, menuRef } = useAnchoredMenu()
  const [search, setSearch] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) { setSearch(''); setTimeout(() => inputRef.current?.focus(), 60) }
  }, [open])

  const selected = options.find(o => o.col === value)
  const filtered = search
    ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
    : options

  const pill = pillStyles[color] ?? pillStyles.indigo

  return (
    <div className="relative inline-flex items-center gap-1">
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-semibold transition-all duration-150 cursor-pointer ${
          selected
            ? pill
            : 'bg-white text-stone-400 border-dashed border-stone-300 hover:border-indigo-300 hover:text-indigo-500'
        }`}
      >
        {selected ? selected.label : placeholder}
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {nullable && selected && (
        <button
          type="button"
          onClick={onClear}
          className="text-stone-400 hover:text-rose-500 transition-colors cursor-pointer"
          title="Remove"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      {open && rect && createPortal(
        <div
          ref={menuRef}
          style={{ position: 'fixed', left: rect.left, top: rect.top, zIndex: 9999 }}
          className="bg-white rounded-xl shadow-xl border border-stone-100 w-[220px] overflow-hidden"
        >
          {options.length > 5 && (
            <div className="px-3 pt-2.5 pb-1.5 border-b border-stone-100">
              <input
                ref={inputRef}
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search…"
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
            </div>
          )}
          <div className="max-h-[220px] overflow-y-auto py-1">
            {filtered.length ? filtered.map(opt => (
              <button
                key={opt.col}
                type="button"
                onClick={() => { onChange(opt.col); setOpen(false) }}
                className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  value === opt.col
                    ? 'bg-indigo-50 text-indigo-600 font-semibold'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className={`text-[10px] font-medium shrink-0 ${typeColors[opt.type]}`}>{opt.type}</span>
              </button>
            )) : (
              <p className="px-4 py-3 text-xs text-stone-400">No matches</p>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
