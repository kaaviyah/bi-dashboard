import { useMemo } from 'react'
import PlotlyChart from '../charts/PlotlyChart.jsx'
import { aggregateData } from '../../services/chartDataService.js'

function EmptyHint() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6">
      <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-300 mb-4">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      </div>
      <p className="text-sm font-medium text-stone-500 mb-1">Pick what to measure</p>
      <p className="text-xs text-stone-400">Choose a measure and a grouping to see your chart here</p>
    </div>
  )
}

/**
 * Renders a live Plotly preview that re-computes whenever config changes.
 * Shows a helpful placeholder when the config is incomplete.
 */
export default function LivePreview({ rows, config }) {
  const isReady = Boolean(config?.measure && config?.groupBy)

  const { traces, layout } = useMemo(() => {
    if (!isReady) return { traces: [], layout: {} }
    return aggregateData(rows, config)
  }, [rows, config, isReady])

  if (!isReady) return <EmptyHint />

  return (
    <div className="w-full h-full">
      <PlotlyChart traces={traces} layout={layout} />
    </div>
  )
}
