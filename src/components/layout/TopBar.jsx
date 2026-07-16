import { useLocation } from 'react-router-dom'
import useDashboardStore from '../../stores/dashboardStore.js'

const staticTitles = {
  '/':     'Dashboards',
  '/data': 'Data Manager',
}

export default function TopBar({ onMenu }) {
  const { pathname } = useLocation()

  const isDashboard = pathname.startsWith('/dashboard/')
  const dashboardId = isDashboard ? pathname.split('/')[2] : null
  const dashboardName = useDashboardStore(
    s => dashboardId ? (s.dashboards.find(d => d.id === dashboardId)?.name ?? 'Dashboard') : null
  )

  const title =
    staticTitles[pathname] ??
    (isDashboard ? dashboardName : 'InsightBoard')

  return (
    <header className="sticky top-0 z-10 h-16 bg-white border-b border-stone-200 flex items-center gap-2 px-4 sm:px-6 shrink-0">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation menu"
        className="md:hidden -ml-1 p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <h1 className="text-base font-semibold text-stone-900 truncate">{title}</h1>
    </header>
  )
}
