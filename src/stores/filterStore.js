import { create } from 'zustand'

const useFilterStore = create((set) => ({
  dateRange: { from: '', to: '' },
  regions:   [],
  channels:  [],

  setDateRange: (dateRange) => set({ dateRange }),

  toggleRegion: (region) => set(state => ({
    regions: state.regions.includes(region)
      ? state.regions.filter(r => r !== region)
      : [...state.regions, region],
  })),

  toggleChannel: (channel) => set(state => ({
    channels: state.channels.includes(channel)
      ? state.channels.filter(c => c !== channel)
      : [...state.channels, channel],
  })),

  clearFilters: () => set({ dateRange: { from: '', to: '' }, regions: [], channels: [] }),
}))

export default useFilterStore
