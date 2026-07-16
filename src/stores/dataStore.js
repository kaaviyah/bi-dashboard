import { create } from 'zustand'
import { sampleSales } from '../data/sampleSales.js'
import { classifyColumns } from '../utils/columnClassifier.js'
import useFilterStore from './filterStore.js'

const useDataStore = create((set) => ({
  rows:        sampleSales,
  datasetName: 'Sample Sales',
  columns:     classifyColumns(sampleSales),

  setDataset: (rows, name, columns) => {
    set({ rows, datasetName: name, columns: columns ?? classifyColumns(rows) })
    useFilterStore.getState().clearFilters()
  },
}))

export default useDataStore
