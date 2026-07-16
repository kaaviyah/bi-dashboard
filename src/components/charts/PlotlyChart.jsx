import { useEffect, useRef, useCallback } from 'react'
import Plotly from 'plotly.js-dist-min'
import createPlotlyComponent from 'react-plotly.js/factory'

const Plot = createPlotlyComponent(Plotly)

export default function PlotlyChart({ traces, layout, plotlyConfig = {}, scrollable = false, staticWidth = false }) {
  const containerRef = useRef(null)
  const plotDivRef   = useRef(null)

  const captureDiv = useCallback((_figure, graphDiv) => {
    plotDivRef.current = graphDiv
  }, [])

  useEffect(() => {
    if (scrollable || staticWidth) return
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      if (plotDivRef.current) Plotly.Plots.resize(plotDivRef.current)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [scrollable, staticWidth])

  return (
    <div
      ref={containerRef}
      className={scrollable ? 'table-scroll' : undefined}
      style={{
        width:     '100%',
        height:    '100%',
        overflowX: scrollable ? 'auto' : 'hidden',
        overflowY: scrollable ? 'auto' : 'hidden',
      }}
    >
      <Plot
        data={traces ?? []}
        layout={layout ?? {}}
        config={{
          responsive:     !scrollable && !staticWidth,
          displayModeBar: false,
          ...plotlyConfig,
        }}
        style={{ width: (scrollable || staticWidth) ? undefined : '100%', height: '100%' }}
        useResizeHandler={!scrollable && !staticWidth}
        onInitialized={captureDiv}
        onUpdate={captureDiv}
      />
    </div>
  )
}
