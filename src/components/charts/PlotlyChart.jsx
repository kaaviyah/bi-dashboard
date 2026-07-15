import Plotly from 'plotly.js-dist-min'
import createPlotlyComponent from 'react-plotly.js/factory'

// Only file in the project that imports Plotly.
// All other components receive pre-built traces+layout from chartDataService.
const Plot = createPlotlyComponent(Plotly)

export default function PlotlyChart({ traces, layout, plotlyConfig = {} }) {
  return (
    <Plot
      data={traces ?? []}
      layout={layout ?? {}}
      config={{
        responsive: true,
        displayModeBar: false,
        ...plotlyConfig,
      }}
      style={{ width: '100%', height: '100%' }}
      useResizeHandler
    />
  )
}
