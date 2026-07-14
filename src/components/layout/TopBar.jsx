import { useLocation, useMatches } from 'react-router-dom'

const staticTitles = {
  '/': 'Dashboards',
  '/data': 'Data Manager',
}

export default function TopBar() {
  const { pathname } = useLocation()
  const title =
    staticTitles[pathname] ??
    (pathname.startsWith('/dashboard/') ? 'Dashboard' : 'InsightBoard')

  return (
    <header className="sticky top-0 z-10 h-16 bg-white border-b border-stone-200 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-base font-semibold text-stone-900">{title}</h1>
    </header>
  )
}
