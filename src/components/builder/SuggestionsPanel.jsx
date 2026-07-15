import { generateSuggestions } from '../../utils/columnClassifier.js'

const typeLabels = { bar: 'Bar', line: 'Line', area: 'Area', pie: 'Pie', donut: 'Donut', table: 'Table' }

/**
 * Shows 3 one-click chart suggestions derived from the dataset columns.
 * Clicking a card populates the sentence builder with that config.
 */
export default function SuggestionsPanel({ columns, onUse }) {
  const suggestions = generateSuggestions(columns)
  if (!suggestions.length) return null

  return (
    <div>
      <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2.5">
        Suggested charts
      </p>
      <div className="space-y-2">
        {suggestions.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onUse(s)}
            className="w-full text-left flex items-center gap-3 px-4 py-3 bg-white border border-stone-100 hover:border-indigo-200 hover:bg-indigo-50/40 rounded-xl transition-all duration-150 group cursor-pointer"
          >
            <span className="text-xl shrink-0">{s.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-stone-800 truncate">{s.title}</p>
              <p className="text-xs text-stone-400">{typeLabels[s.config.type] ?? s.config.type} chart</p>
            </div>
            <span className="text-xs text-indigo-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              Use →
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
