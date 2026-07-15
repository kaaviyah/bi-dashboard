import { useMemo, useState } from 'react'
import { sampleSales } from '../data/sampleSales.js'
import { computeKpis } from '../services/chartDataService.js'
import KpiCard from '../components/charts/KpiCard.jsx'
import ChartCard from '../components/charts/ChartCard.jsx'
import SentenceBuilder from '../components/builder/SentenceBuilder.jsx'
import Button from '../components/ui/Button.jsx'

const DEMO_CHARTS = [
  {
    id: 'demo-1',
    title: 'Revenue by Region',
    type: 'bar',
    measure: 'revenue',
    groupBy: 'region',
    agg: 'sum',
  },
  {
    id: 'demo-2',
    title: 'Monthly Revenue Trend',
    type: 'line',
    measure: 'revenue',
    groupBy: 'date',
    dateGranularity: 'month',
    agg: 'sum',
  },
  {
    id: 'demo-3',
    title: 'Revenue by Product Category',
    type: 'pie',
    measure: 'revenue',
    groupBy: 'product_category',
    agg: 'sum',
  },
  {
    id: 'demo-4',
    title: 'Revenue by Channel & Segment',
    type: 'bar',
    measure: 'revenue',
    groupBy: 'channel',
    splitBy: 'customer_segment',
    agg: 'sum',
  },
]

export default function Dashboard() {
  const kpis                  = useMemo(() => computeKpis(sampleSales), [])
  const [builderOpen, setBuilderOpen] = useState(false)
  // User-added charts (will be persisted via Zustand in Phase 4)
  const [userCharts, setUserCharts]   = useState([])

  const allCharts = [...DEMO_CHARTS, ...userCharts]

  const handleAdd = (chartConfig) => {
    setUserCharts(prev => [...prev, chartConfig])
  }

  const handleDelete = (id) => {
    setUserCharts(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div>
      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpis.map(kpi => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      {/* Charts header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-stone-500">
          {allCharts.length} chart{allCharts.length !== 1 ? 's' : ''}
        </p>
        <Button onClick={() => setBuilderOpen(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add chart
        </Button>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-2 gap-4">
        {allCharts.map(config => (
          <ChartCard
            key={config.id}
            title={config.title}
            chartConfig={config}
            rows={sampleSales}
            onDelete={userCharts.find(c => c.id === config.id) ? () => handleDelete(config.id) : undefined}
          />
        ))}
      </div>

      {/* Chart Builder modal */}
      <SentenceBuilder
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        rows={sampleSales}
        onAdd={handleAdd}
      />
    </div>
  )
}
