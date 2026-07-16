import { create } from 'zustand'

// Filters are dataset-agnostic: a date range plus a map of
// { columnKey: [selected values] } so the bar can filter on whatever
// low-cardinality columns the active dataset actually has.
const useFilterStore = create((set) => ({
  dateRange:  { from: '', to: '' },
  dimensions: {},

  setDateRange: (dateRange) => set({ dateRange }),

  toggleDimension: (col, value) => set(state => {
    const current = state.dimensions[col] ?? []
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    const dimensions = { ...state.dimensions }
    if (next.length) dimensions[col] = next
    else delete dimensions[col]
    return { dimensions }
  }),

  clearFilters: () => set({ dateRange: { from: '', to: '' }, dimensions: {} }),
}))

export default useFilterStore
