import { create } from 'zustand'
import { sampleSales } from '../data/sampleSales.js'
import { classifyColumns } from '../utils/columnClassifier.js'
import useFilterStore from './filterStore.js'

const useDataStore = create((set) => ({
  rows:        sampleSales,
  datasetName: 'Sample Sales',
  columns:     classifyColumns(sampleSales),

  // Swap the active dataset. Pass explicit `columns` to honour user type
  // corrections from the Data Manager; otherwise classify automatically.
  // Clears any active filters, since they refer to the previous dataset's columns.
  setDataset: (rows, name, columns) => {
    set({ rows, datasetName: name, columns: columns ?? classifyColumns(rows) })
    useFilterStore.getState().clearFilters()
  },
}))

export default useDataStore
