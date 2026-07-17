import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import useDashboardStore from '../../stores/dashboardStore.js'

const staticTitles = {
  '/':     'Dashboards',
  '/data': 'Data Manager',
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

export default function TopBar({ onMenu }) {
  const { pathname } = useLocation()
  const renameDashboard = useDashboardStore(s => s.renameDashboard)
  const navigate = useNavigate()

  const isDashboard = pathname.startsWith('/dashboard/')
  const dashboardId = isDashboard ? pathname.split('/')[2] : null
  const dashboard = useDashboardStore(s => (dashboardId ? s.dashboards.find(d => d.id === dashboardId) : null))
  const dashboardName = dashboard?.name ?? (isDashboard ? 'Dashboard' : null)

  const title = staticTitles[pathname] ?? (isDashboard ? dashboardName : 'InsightBoard')

  const [editing, setEditing] = useState(false)
  const [draft, setDraft]     = useState('')
  const cancelRef = useRef(false)

  useEffect(() => { setEditing(false) }, [pathname])

  const canRename = isDashboard && Boolean(dashboard)

  const startEdit = () => { setDraft(dashboardName ?? ''); setEditing(true) }
  const commit = () => {
    if (cancelRef.current) { cancelRef.current = false; setEditing(false); return }
    const name = draft.trim()
    if (name) renameDashboard(dashboardId, name)
    setEditing(false)
  }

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

      {isDashboard && (
        <button
          type="button"
          onClick={() => navigate('/')}
          title="Back to dashboards"
          className="-ml-1 flex items-center gap-1 pl-1 pr-2 py-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          <span className="hidden sm:inline text-sm font-medium"></span>
        </button>
      )}

      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={e => {
            if (e.key === 'Enter')  e.currentTarget.blur()
            if (e.key === 'Escape') { cancelRef.current = true; e.currentTarget.blur() }
          }}
          placeholder="Dashboard name"
          className="text-base font-semibold text-stone-900 bg-white border border-indigo-300 rounded-lg px-2 py-1 max-w-[60vw] sm:max-w-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      ) : canRename ? (
        <button
          type="button"
          onClick={startEdit}
          title="Rename dashboard"
          className="group flex items-center gap-1.5 min-w-0 text-base font-semibold text-stone-900 hover:text-indigo-600 transition-colors cursor-pointer"
        >
          <span className="truncate">{title}</span>
          <span className="text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <PencilIcon />
          </span>
        </button>
      ) : (
        <h1 className="text-base font-semibold text-stone-900 truncate">{title}</h1>
      )}
    </header>
  )
}
