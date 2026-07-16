import { formatCurrency, formatNumber, formatPercent } from '../../utils/formatters.js'

export default function KpiCard({ label, value, trend, format }) {
  const display  = format === 'currency' ? formatCurrency(value) : formatNumber(value)
  const hasTrend = typeof trend === 'number' && isFinite(trend)
  const up       = trend >= 0

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-5">
      <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">{label}</p>
      <p className="text-[1.75rem] font-bold text-stone-900 leading-none mb-3">{display}</p>
      {hasTrend ? (
        <div className={`flex items-center gap-1 text-xs font-semibold ${up ? 'text-emerald-600' : 'text-rose-500'}`}>
          <span>{up ? '▲' : '▼'}</span>
          <span>{formatPercent(Math.abs(trend))} vs prev period</span>
        </div>
      ) : (
        <div className="text-xs font-medium text-stone-300">No prior period to compare</div>
      )}
    </div>
  )
}
