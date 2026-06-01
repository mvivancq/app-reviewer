import { Link } from 'react-router-dom'
import type { AppListItem } from '../../types/app'

interface SyncedAppsListProps {
  apps: AppListItem[]
}

export function SyncedAppsList({ apps }: SyncedAppsListProps) {
  if (apps.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">
        No synced apps yet. Add one below to fetch reviews from the App Store.
      </p>
    )
  }

  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {apps.map((app) => (
        <li
          key={app.id}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
        >
          <div>
            <p className="font-medium text-slate-900">{app.name}</p>
            <p className="text-sm text-slate-500">
              {app.platform.toUpperCase()} · ID {app.id}
            </p>
          </div>
          <Link
            to={`/?appId=${app.id}`}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View reviews
          </Link>
        </li>
      ))}
    </ul>
  )
}
