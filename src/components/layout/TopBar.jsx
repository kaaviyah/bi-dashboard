import { useLocation } from 'react-router-dom'
import useDashboardStore from '../../stores/dashboardStore.js'

const staticTitles = {
  '/':     'Dashboards',
  '/data': 'Data Manager',
}

export default function TopBar() {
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
    <header className="sticky top-0 z-10 h-16 bg-white border-b border-stone-200 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-base font-semibold text-stone-900">{title}</h1>
    </header>
  )
}
