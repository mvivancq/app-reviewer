import { AddAppForm } from '../components/apps/AddAppForm'
import { SyncedAppsList } from '../components/apps/SyncedAppsList'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { useAddApp } from '../hooks/useAddApp'
import { useApps } from '../hooks/useApps'
import { constants } from '../utils/constants'
import { getErrorMessage } from '../utils/error-message'

export function SyncedAppsPage() {
  const {
    data: apps = [],
    isLoading,
    isError,
    error,
  } = useApps()

  const addApp = useAddApp()
  const existingAppIds = apps.map((app) => app.id)

  async function handleAddApp(input: { id: string; name: string }) {
    await addApp.mutateAsync(input)
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <LoadingSpinner label="Loading synced apps..." />
      </main>
    )
  }

  if (isError) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="py-12 text-center text-red-600" role="alert">
          Could not load apps: {getErrorMessage(error)}
        </p>
        <p className="text-center text-sm text-slate-500">
          Make sure the Runway backend is running at{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">
            {constants.api.baseUrl}
          </code>
          .
        </p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Synced Apps</h1>
        <p className="mt-2 text-slate-600">
          iOS apps configured in Runway. New apps are synced once when added.
        </p>
      </header>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Configured apps
        </h2>
        <SyncedAppsList apps={apps} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <AddAppForm
          existingAppIds={existingAppIds}
          onSubmit={handleAddApp}
          isSubmitting={addApp.isPending}
        />
      </section>
    </main>
  )
}
