import { useParams, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import useDashboardStore from '../stores/dashboardStore.js'
import useDataStore from '../stores/dataStore.js'
import { computeKpis } from '../services/chartDataService.js'
import KpiCard from '../components/charts/KpiCard.jsx'
import FilterBar from '../components/dashboard/FilterBar.jsx'
import DashboardGrid from '../components/dashboard/DashboardGrid.jsx'
import SentenceBuilder from '../components/builder/SentenceBuilder.jsx'
import Button from '../components/ui/Button.jsx'

function EditIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export default function Dashboard() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const { addChart, removeChart, duplicateChart, updateChart, updateLayout } = useDashboardStore()
  const rows      = useDataStore(s => s.rows)
  const columns   = useDataStore(s => s.columns)
  const dashboard = useDashboardStore(s => s.dashboards.find(d => d.id === id))

  const [editMode,     setEditMode]     = useState(false)
  const [builderOpen,  setBuilderOpen]  = useState(false)
  const [editingChart, setEditingChart] = useState(null)

  const openAddChart  = () => { setEditingChart(null); setBuilderOpen(true) }
  const openEditChart = (config) => { setEditingChart(config); setBuilderOpen(true) }
  const closeBuilder  = () => { setBuilderOpen(false); setEditingChart(null) }

  const kpis = useMemo(() => computeKpis(rows, columns), [rows, columns])

  if (!dashboard) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-stone-500 mb-3">Dashboard not found.</p>
        <button
          onClick={() => navigate('/')}
          className="text-indigo-500 text-sm hover:underline cursor-pointer"
        >
          ← Back to home
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* KPI Row */}
      {kpis.length > 0 && (
        <div
          className="grid gap-4 mb-5"
          style={{ gridTemplateColumns: `repeat(${Math.min(4, kpis.length)}, minmax(0, 1fr))` }}
        >
          {kpis.map(kpi => <KpiCard key={kpi.label} {...kpi} />)}
        </div>
      )}

      {/* Filter bar */}
      <FilterBar />

      {/* Charts header */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-stone-500">
          {dashboard.charts.length} chart{dashboard.charts.length !== 1 ? 's' : ''}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditMode(e => !e)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              editMode
                ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                : 'bg-white text-stone-500 border-stone-200 hover:border-stone-300 hover:text-stone-700'
            }`}
          >
            {editMode ? <CheckIcon /> : <EditIcon />}
            {editMode ? 'Done editing' : 'Edit layout'}
          </button>
          <Button onClick={openAddChart}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add chart
          </Button>
        </div>
      </div>

      {/* Chart grid */}
      <DashboardGrid
        charts={dashboard.charts}
        layout={dashboard.layout}
        editMode={editMode}
        rows={rows}
        onLayoutChange={l => updateLayout(id, l)}
        onEdit={openEditChart}
        onDelete={cid => removeChart(id, cid)}
        onDuplicate={cid => duplicateChart(id, cid)}
      />

      {/* Chart builder modal */}
      <SentenceBuilder
        open={builderOpen}
        onClose={closeBuilder}
        rows={rows}
        onAdd={config => addChart(id, config)}
        editConfig={editingChart}
        onSave={config => updateChart(id, config.id, config)}
      />
    </div>
  )
}
