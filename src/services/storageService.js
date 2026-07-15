const KEY = 'insightboard:dashboards'

export const storageService = {
  loadDashboards() {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  },

  saveDashboards(dashboards) {
    try {
      localStorage.setItem(KEY, JSON.stringify(dashboards))
    } catch {
      // quota exceeded — fail silently
    }
  },

  clearAll() {
    localStorage.removeItem(KEY)
  },
}
