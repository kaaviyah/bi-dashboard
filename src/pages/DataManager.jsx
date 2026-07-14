import Badge from '../components/ui/Badge.jsx'

export default function DataManager() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 mb-5">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
        </svg>
      </div>
      <h2 className="text-base font-semibold text-stone-800 mb-1">Data Manager</h2>
      <p className="text-sm text-stone-500 mb-4">CSV upload, column detection, and table preview coming in Phase 5.</p>
      <Badge color="emerald">Phase 5</Badge>
    </div>
  )
}
