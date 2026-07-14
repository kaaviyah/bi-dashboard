const colorMap = {
  indigo:  'bg-indigo-50 text-indigo-600',
  coral:   'bg-rose-50 text-rose-500',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber:   'bg-amber-50 text-amber-600',
  sky:     'bg-sky-50 text-sky-600',
  violet:  'bg-violet-50 text-violet-600',
  stone:   'bg-stone-100 text-stone-600',
}

export default function Badge({ children, color = 'indigo', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorMap[color] ?? colorMap.stone} ${className}`}
    >
      {children}
    </span>
  )
}
