import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AppSelector } from '../components/apps/AppSelector'
import { ReviewList } from '../components/reviews/ReviewList'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { useApps } from '../hooks/useApps'
import { useReviews } from '../hooks/useReviews'
import type { ReviewQueryParams } from '../types/review'
import { constants } from '../utils/constants'
import { getErrorMessage } from '../utils/error-message'

export function ReviewsPage() {
  const [searchParams] = useSearchParams()
  const {
    data: apps = [],
    isLoading: appsLoading,
    isError: appsError,
    error: appsQueryError,
  } = useApps()

  const [selectedAppId, setSelectedAppId] = useState<string | null>(null)
  const [usernameFilter, setUsernameFilter] = useState('')
  const [scoreFilter, setScoreFilter] = useState<number | ''>('')

  useEffect(() => {
    const appIdFromUrl = searchParams.get('appId')
    if (appIdFromUrl && apps.some((app) => app.id === appIdFromUrl)) {
      setSelectedAppId(appIdFromUrl)
      return
    }
    if (apps.length > 0) {
      setSelectedAppId((current) => current ?? apps[0].id)
    } else {
      setSelectedAppId(null)
    }
  }, [apps, searchParams])

  const reviewFilters = useMemo<ReviewQueryParams>(() => {
    const filters: ReviewQueryParams = {}
    const trimmedUsername = usernameFilter.trim()
    if (trimmedUsername) filters.username = trimmedUsername
    if (scoreFilter !== '') filters.score = scoreFilter
    return filters
  }, [usernameFilter, scoreFilter])

  const {
    data: reviews = [],
    isLoading: reviewsLoading,
    isError: reviewsError,
    error: reviewsQueryError,
    isFetching: reviewsFetching,
  } = useReviews(selectedAppId, reviewFilters)

  const selectedApp = apps.find((app) => app.id === selectedAppId)

  if (appsLoading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <LoadingSpinner label="Loading apps..." />
      </main>
    )
  }

  if (appsError) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="py-12 text-center text-red-600" role="alert">
          Could not load apps: {getErrorMessage(appsQueryError)}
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
        <h1 className="text-3xl font-bold text-slate-900">
          Recent App Store Reviews
        </h1>
        <p className="mt-2 text-slate-600">
          Reviews synced from the last {constants.reviews.recentWindow.hours}{' '}
          hours, newest first.
        </p>
      </header>

      <section className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {apps.length === 0 ? (
          <p className="text-sm text-slate-600">
            No apps configured yet.{' '}
            <Link
              to="/synced-apps"
              className="font-medium text-slate-900 underline-offset-2 hover:underline"
            >
              Add a synced app
            </Link>{' '}
            to get started.
          </p>
        ) : (
          <AppSelector
            apps={apps}
            selectedAppId={selectedAppId}
            onSelect={setSelectedAppId}
          />
        )}

        {apps.length > 0 && (
          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-700">
                Filter by author (optional)
              </span>
              <input
                type="search"
                value={usernameFilter}
                onChange={(event) => setUsernameFilter(event.target.value)}
                placeholder="Partial match, case-insensitive"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-700">
                Filter by stars (optional)
              </span>
              <select
                value={scoreFilter}
                onChange={(event) => {
                  const value = event.target.value
                  setScoreFilter(value === '' ? '' : Number(value))
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                <option value="">All ratings</option>
                {[5, 4, 3, 2, 1].map((stars) => (
                  <option key={stars} value={stars}>
                    {stars} {stars === 1 ? 'star' : 'stars'}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </section>

      {selectedApp && (
        <p className="mb-4 text-sm text-slate-500">
          Showing reviews for <strong>{selectedApp.name}</strong>
          {reviewsFetching && !reviewsLoading ? ' (refreshing…)' : ''}
        </p>
      )}

      {apps.length === 0 ? null : !selectedAppId ? (
        <LoadingSpinner label="Loading reviews..." />
      ) : reviewsLoading ? (
        <LoadingSpinner label="Loading reviews..." />
      ) : reviewsError ? (
        <p className="py-8 text-center text-red-600" role="alert">
          Could not load reviews: {getErrorMessage(reviewsQueryError)}
        </p>
      ) : (
        <div
          className={reviewsFetching ? 'opacity-60 transition-opacity' : ''}
          aria-busy={reviewsFetching}
        >
          <ReviewList reviews={reviews} />
        </div>
      )}
    </main>
  )
}
