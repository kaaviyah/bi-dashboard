import { useMemo } from 'react'
import Card from '../ui/Card.jsx'
import Dropdown from '../ui/Dropdown.jsx'
import PlotlyChart from './PlotlyChart.jsx'
import { aggregateData } from '../../services/chartDataService.js'

function KebabIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="5"  r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  )
}

export default function ChartCard({ title, chartConfig, rows, onEdit, onDuplicate, onDelete }) {
  const { traces, layout } = useMemo(
    () => aggregateData(rows, chartConfig),
    [rows, chartConfig]
  )

  return (
    <Card className="p-5 flex flex-col h-[320px]">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h3 className="text-sm font-semibold text-stone-800 truncate">{title}</h3>
        <Dropdown
          trigger={
            <button className="ml-2 shrink-0 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg p-1.5 transition-colors cursor-pointer">
              <KebabIcon />
            </button>
          }
          items={[
            { label: 'Edit',      onClick: onEdit      },
            { label: 'Duplicate', onClick: onDuplicate },
            { divider: true },
            { label: 'Delete',    onClick: onDelete, danger: true },
          ]}
          align="right"
        />
      </div>
      <div className="flex-1 min-h-0">
        <PlotlyChart traces={traces} layout={layout} />
      </div>
    </Card>
  )
}
