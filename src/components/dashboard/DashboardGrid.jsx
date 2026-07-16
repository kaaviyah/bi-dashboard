import { useRef, useState, useEffect } from 'react'
import { ReactGridLayout, WidthProvider } from 'react-grid-layout/legacy'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import ChartCard from '../charts/ChartCard.jsx'

const ReactGridLayoutWithWidth = WidthProvider(ReactGridLayout)

export default function DashboardGrid({
  charts,
  layout,
  editMode,
  rows,
  onLayoutChange,
  onEdit,
  onDelete,
  onDuplicate,
}) {
  const didMount = useRef(false)

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = () => setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const handleLayoutChange = (newLayout) => {
    if (!didMount.current) { didMount.current = true; return }
    onLayoutChange(newLayout)
  }

  if (!charts.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-14 h-14 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-300 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
        </div>
        <p className="text-sm font-medium text-stone-500 mb-1">No charts yet</p>
        <p className="text-xs text-stone-400">Click "Add chart" to build your first one</p>
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className="space-y-4">
        {charts.map(config => (
          <div key={config.id} className="h-[340px]">
            <ChartCard
              title={config.title}
              chartConfig={config}
              rows={rows}
              editMode={false}
              onEdit={() => onEdit(config)}
              onDelete={() => onDelete(config.id)}
              onDuplicate={() => onDuplicate(config.id)}
            />
          </div>
        ))}
      </div>
    )
  }

  return (
    <ReactGridLayoutWithWidth
      layout={layout}
      cols={12}
      rowHeight={38}
      compactType="vertical"
      isDraggable={editMode}
      isResizable={editMode}
      onLayoutChange={handleLayoutChange}
      draggableHandle=".drag-handle"
      margin={[16, 16]}
      containerPadding={[0, 0]}
      resizeHandles={['se']}
    >
      {charts.map(config => (
        <div key={config.id} className="h-full overflow-hidden">
          <ChartCard
            title={config.title}
            chartConfig={config}
            rows={rows}
            editMode={editMode}
            onEdit={() => onEdit(config)}
            onDelete={() => onDelete(config.id)}
            onDuplicate={() => onDuplicate(config.id)}
          />
        </div>
      ))}
    </ReactGridLayoutWithWidth>
  )
}
