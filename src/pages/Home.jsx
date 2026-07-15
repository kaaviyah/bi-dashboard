import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'

function GridIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}

const quickStartCards = [
  { emoji: '📊', title: 'Sales by Region', description: 'See which regions drive the most revenue', badge: 'Bar chart' },
  { emoji: '📈', title: 'Revenue Over Time', description: 'Spot trends across the last 12 months', badge: 'Line chart' },
  { emoji: '🏆', title: 'Top Products', description: 'Your best-performing categories at a glance', badge: 'Pie chart' },
]

export default function Home() {
  // Will be replaced with dashboardStore in Phase 4
  const [dashboards] = useState([])
  const navigate = useNavigate()

  if (dashboards.length === 0) {
    return (
      <div className="max-w-2xl mx-auto pt-8">
        <EmptyState
          icon={<GridIcon />}
          title="No dashboards yet"
          description="Create your first dashboard or explore InsightBoard with our sample sales data — no setup needed."
          action={
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <Button>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Create dashboard
              </Button>
              <Button variant="secondary" onClick={() => navigate('/dashboard/demo')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                Try with sample data
              </Button>
            </div>
          }
        />

        <div className="mt-4 mb-3 px-1">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wide">Quick start ideas</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {quickStartCards.map(({ emoji, title, description, badge }) => (
            <Card
              key={title}
              className="p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-150"
            >
              <div className="text-2xl mb-3">{emoji}</div>
              <h3 className="text-sm font-semibold text-stone-800 mb-1">{title}</h3>
              <p className="text-xs text-stone-500 mb-3">{description}</p>
              <Badge color="indigo">{badge}</Badge>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-500">{dashboards.length} dashboard{dashboards.length !== 1 ? 's' : ''}</p>
        <Button>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Create dashboard
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {dashboards.map((d) => (
          <Card
            key={d.id}
            className="p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-150"
            onClick={() => navigate(`/dashboard/${d.id}`)}
          >
            <h3 className="text-sm font-semibold text-stone-800 mb-1">{d.name}</h3>
            <p className="text-xs text-stone-400">{d.chartCount ?? 0} charts</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
