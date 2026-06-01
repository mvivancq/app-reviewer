import type { AppListItem } from '../../types/app'

interface AppSelectorProps {
  apps: AppListItem[]
  selectedAppId: string | null
  onSelect: (appId: string) => void
  disabled?: boolean
}

export function AppSelector({
  apps,
  selectedAppId,
  onSelect,
  disabled = false,
}: AppSelectorProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">iOS app</span>
      <select
        value={selectedAppId ?? ''}
        onChange={(event) => onSelect(event.target.value)}
        disabled={disabled || apps.length === 0}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {apps.length === 0 ? (
          <option value="">No apps configured</option>
        ) : (
          apps.map((app) => (
            <option key={app.id} value={app.id}>
              {app.name} ({app.id})
            </option>
          ))
        )}
      </select>
    </label>
  )
}
