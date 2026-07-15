import { create } from 'zustand'
import { storageService } from '../services/storageService.js'

// ─── Demo dashboard seeded on first load ─────────────────────────────────────

const DEMO_CHARTS = [
  { id: 'demo-1', title: 'Revenue by Region',          type: 'bar',  measure: 'revenue', groupBy: 'region',           agg: 'sum' },
  { id: 'demo-2', title: 'Monthly Revenue Trend',      type: 'line', measure: 'revenue', groupBy: 'date',             agg: 'sum', dateGranularity: 'month' },
  { id: 'demo-3', title: 'Revenue by Product Category',type: 'pie',  measure: 'revenue', groupBy: 'product_category', agg: 'sum' },
  { id: 'demo-4', title: 'Revenue by Channel & Segment',type: 'bar', measure: 'revenue', groupBy: 'channel', splitBy: 'customer_segment', agg: 'sum' },
]

const DEMO_LAYOUT = [
  { i: 'demo-1', x: 0, y: 0, w: 6, h: 9 },
  { i: 'demo-2', x: 6, y: 0, w: 6, h: 9 },
  { i: 'demo-3', x: 0, y: 9, w: 6, h: 9 },
  { i: 'demo-4', x: 6, y: 9, w: 6, h: 9 },
]

function makeDemoDashboard() {
  return {
    id: 'demo',
    name: 'Sample Dashboard',
    charts: DEMO_CHARTS,
    layout: DEMO_LAYOUT,
    createdAt: new Date().toISOString(),
  }
}

function seedWithDemo(dashboards) {
  if (dashboards.some(d => d.id === 'demo')) return dashboards
  return [makeDemoDashboard(), ...dashboards]
}

// Repack remaining layout items into a tidy 2-column grid (left→right, top→bottom).
// Preserves each item's w and h; only recalculates x and y.
function repackLayout(layout) {
  const sorted = [...layout].sort((a, b) =>
    a.y !== b.y ? a.y - b.y : a.x - b.x
  )
  let y = 0
  let rowMaxH = 0
  return sorted.map((item, i) => {
    const col = i % 2
    if (col === 0 && i > 0) {
      y += rowMaxH
      rowMaxH = 0
    }
    rowMaxH = Math.max(rowMaxH, item.h)
    return { ...item, x: col * 6, y }
  })
}

// ─── Store ────────────────────────────────────────────────────────────────────

const useDashboardStore = create((set, get) => ({
  dashboards: seedWithDemo(storageService.loadDashboards()),

  // ── Read ──────────────────────────────────────────────────────────────────
  getById: (id) => get().dashboards.find(d => d.id === id),

  // ── Dashboard CRUD ────────────────────────────────────────────────────────
  createDashboard: (name) => {
    const dashboard = {
      id:        `db-${Date.now()}`,
      name,
      charts:    [],
      layout:    [],
      createdAt: new Date().toISOString(),
    }
    set(state => {
      const dashboards = [dashboard, ...state.dashboards]
      storageService.saveDashboards(dashboards)
      return { dashboards }
    })
    return dashboard
  },

  deleteDashboard: (id) => {
    set(state => {
      const dashboards = state.dashboards.filter(d => d.id !== id)
      storageService.saveDashboards(dashboards)
      return { dashboards }
    })
  },

  // ── Chart CRUD ────────────────────────────────────────────────────────────
  addChart: (dashboardId, chartConfig) => {
    const dashboard = get().dashboards.find(d => d.id === dashboardId)
    if (!dashboard) return { added: false, message: 'Dashboard not found.' }

    // Duplicate = same type + measure + groupBy + splitBy + agg + dateGranularity
    const isDuplicate = dashboard.charts.some(c =>
      c.type              === chartConfig.type &&
      c.measure           === chartConfig.measure &&
      (c.groupBy ?? null) === (chartConfig.groupBy ?? null) &&
      (c.splitBy ?? null) === (chartConfig.splitBy ?? null) &&
      (c.agg     ?? 'sum')=== (chartConfig.agg ?? 'sum') &&
      (c.dateGranularity ?? null) === (chartConfig.dateGranularity ?? null)
    )
    if (isDuplicate) {
      return { added: false, message: 'This chart already exists on the dashboard.' }
    }

    set(state => {
      const dashboards = state.dashboards.map(d => {
        if (d.id !== dashboardId) return d
        const charts = [...d.charts, chartConfig]
        const maxY   = d.layout.reduce((m, l) => Math.max(m, l.y + l.h), 0)
        const col    = (d.layout.length % 2) * 6
        const layout = [...d.layout, { i: chartConfig.id, x: col, y: maxY, w: 6, h: 9 }]
        return { ...d, charts, layout }
      })
      storageService.saveDashboards(dashboards)
      return { dashboards }
    })
    return { added: true }
  },

  removeChart: (dashboardId, chartId) => {
    set(state => {
      const dashboards = state.dashboards.map(d => {
        if (d.id !== dashboardId) return d
        const charts = d.charts.filter(c => c.id !== chartId)
        const trimmed = d.layout.filter(l => l.i !== chartId)
        return {
          ...d,
          charts,
          layout: repackLayout(trimmed),
        }
      })
      storageService.saveDashboards(dashboards)
      return { dashboards }
    })
  },

  duplicateChart: (dashboardId, chartId) => {
    const dashboard = get().dashboards.find(d => d.id === dashboardId)
    if (!dashboard) return
    const original = dashboard.charts.find(c => c.id === chartId)
    if (!original) return
    const copy = { ...original, id: `chart-${Date.now()}`, title: `${original.title} (copy)` }
    get().addChart(dashboardId, copy)
  },

  // Replace an existing chart's config in place (keeps its id → layout unchanged)
  updateChart: (dashboardId, chartId, chartConfig) => {
    set(state => {
      const dashboards = state.dashboards.map(d => {
        if (d.id !== dashboardId) return d
        const charts = d.charts.map(c => (c.id === chartId ? { ...chartConfig, id: chartId } : c))
        return { ...d, charts }
      })
      storageService.saveDashboards(dashboards)
      return { dashboards }
    })
  },

  // ── Layout ────────────────────────────────────────────────────────────────
  updateLayout: (dashboardId, newLayout) => {
    set(state => {
      const dashboards = state.dashboards.map(d =>
        d.id === dashboardId ? { ...d, layout: newLayout } : d
      )
      storageService.saveDashboards(dashboards)
      return { dashboards }
    })
  },
}))

export default useDashboardStore
