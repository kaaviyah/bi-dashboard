import { create } from 'zustand'

const useFilterStore = create((set) => ({
  dateRange:  { from: '', to: '' },
  dimensions: {},
  appliesTo:  [],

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

  toggleTarget: (chartId) => set(state => ({
    appliesTo: state.appliesTo.includes(chartId)
      ? state.appliesTo.filter(id => id !== chartId)
      : [...state.appliesTo, chartId],
  })),

  setAppliesTo: (ids) => set({ appliesTo: ids }),

  clearFilters: () => set({ dateRange: { from: '', to: '' }, dimensions: {}, appliesTo: [] }),
}))

export default useFilterStore
