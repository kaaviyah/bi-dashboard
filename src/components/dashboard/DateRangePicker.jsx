export default function DateRangePicker({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-stone-400">Date</span>
      <input
        type="date"
        value={value.from}
        onChange={e => onChange({ ...value, from: e.target.value })}
        className="text-xs border border-stone-200 rounded-lg px-2.5 py-1.5 text-stone-700 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300 focus:border-indigo-300 transition cursor-pointer"
      />
      <span className="text-xs text-stone-400">→</span>
      <input
        type="date"
        value={value.to}
        min={value.from || undefined}
        onChange={e => onChange({ ...value, to: e.target.value })}
        className="text-xs border border-stone-200 rounded-lg px-2.5 py-1.5 text-stone-700 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300 focus:border-indigo-300 transition cursor-pointer"
      />
    </div>
  )
}
