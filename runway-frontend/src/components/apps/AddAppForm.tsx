import { type FormEvent, useState } from 'react'
import { getErrorMessage } from '../../utils/error-message'

interface AddAppFormProps {
  existingAppIds: string[]
  onSubmit: (input: { id: string; name: string }) => Promise<void>
  isSubmitting: boolean
}

export function AddAppForm({
  existingAppIds,
  onSubmit,
  isSubmitting,
}: AddAppFormProps) {
  const [appId, setAppId] = useState('')
  const [name, setName] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError(null)
    setSuccessMessage(null)

    const trimmedId = appId.trim()
    const trimmedName = name.trim()

    if (!/^\d+$/.test(trimmedId)) {
      setLocalError('App ID must be numeric (from the App Store URL).')
      return
    }

    if (!trimmedName) {
      setLocalError('App name is required.')
      return
    }

    if (existingAppIds.includes(trimmedId)) {
      setLocalError('This app is already configured.')
      return
    }

    try {
      await onSubmit({ id: trimmedId, name: trimmedName })
      setSuccessMessage(`App ${trimmedId} added and synced.`)
      setAppId('')
      setName('')
    } catch (error) {
      setLocalError(getErrorMessage(error))
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-800">Add iOS app</h2>
      <p className="text-xs text-slate-500">
        Use the numeric id from the App Store URL (e.g.{' '}
        <code className="rounded bg-slate-100 px-1">
          …/id447188370
        </code>
        ). The backend will fetch reviews once for this new app.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">App Store ID</span>
          <input
            type="text"
            inputMode="numeric"
            value={appId}
            onChange={(event) => setAppId(event.target.value)}
            placeholder="595068606"
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:opacity-50"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">Display name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="My App"
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:opacity-50"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? 'Adding and syncing…' : 'Add app'}
      </button>

      {localError && (
        <p className="text-sm text-red-600" role="alert">
          {localError}
        </p>
      )}

      {successMessage && (
        <p className="text-sm text-emerald-700" role="status">
          {successMessage}
        </p>
      )}
    </form>
  )
}
