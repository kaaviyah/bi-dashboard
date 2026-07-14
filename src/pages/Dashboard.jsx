import { useParams } from 'react-router-dom'
import Badge from '../components/ui/Badge.jsx'

export default function Dashboard() {
  const { id } = useParams()
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-400 mb-5">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
        </svg>
      </div>
      <h2 className="text-base font-semibold text-stone-800 mb-1">Dashboard view</h2>
      <p className="text-sm text-stone-500 mb-4">KPI row, chart grid, and filters coming in Phase 2.</p>
      <Badge color="amber">Phase 2</Badge>
    </div>
  )
}
