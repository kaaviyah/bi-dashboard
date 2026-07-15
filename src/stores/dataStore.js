import { create } from 'zustand'
import { sampleSales } from '../data/sampleSales.js'
import { classifyColumns } from '../utils/columnClassifier.js'

const useDataStore = create((set) => ({
  rows:        sampleSales,
  datasetName: 'Sample Sales',
  columns:     classifyColumns(sampleSales),

  setDataset: (rows, name) => set({
    rows,
    datasetName: name,
    columns: classifyColumns(rows),
  }),
}))

export default useDataStore
